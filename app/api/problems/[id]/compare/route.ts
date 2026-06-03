import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendClaudeMessage } from "@/lib/claude";
import { chargeAi, chargeErrorResponse } from "@/lib/billing-guard";
import { z } from "zod";

const DAILY_LIMITS: Record<string, number> = { FREE: 3, PRO: 20, ENTERPRISE: Infinity };

const bodySchema = z.object({
  nodeId: z.string(),
  nodeDescription: z.string().min(1),
  count: z.number().int().min(2).max(5).default(3),
});

async function generateApproach(
  problemTitle: string,
  nodeDescription: string,
  approachIndex: number,
  userConfig: any
): Promise<Record<string, unknown>> {
  const systemPrompt = `You are an expert problem solver. Generate a distinct solution approach.
Return ONLY valid JSON with this exact structure:
{
  "title": "Approach name",
  "summary": "2-3 sentence summary",
  "pros": ["pro1", "pro2", "pro3"],
  "cons": ["con1", "con2"],
  "steps": ["step1", "step2", "step3", "step4"]
}`;

  const response = await sendClaudeMessage(
    [{
      role: "user",
      content: `Problem: ${problemTitle}\n\nSolve this sub-problem using approach #${approachIndex + 1} (be distinct from other approaches):\n${nodeDescription}`,
    }],
    systemPrompt,
    userConfig
  );

  let text = response.content;
  const match = text.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/);
  if (match) text = match[1];

  try {
    return JSON.parse(text);
  } catch {
    return {
      title: `Approach ${approachIndex + 1}`,
      summary: response.content.slice(0, 200),
      pros: [],
      cons: [],
      steps: [],
    };
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });

    const { nodeId, nodeDescription, count } = parsed.data;

    // Check rate limit
    const subscription = await prisma.subscription.findFirst({ where: { userId: session.user.id } });
    const tier = subscription?.tier ?? "FREE";
    const dailyLimit = DAILY_LIMITS[tier] ?? 3;

    const dayStart = new Date();
    dayStart.setHours(0, 0, 0, 0);

    const todayCount = await prisma.solutionVariant.count({
      where: {
        problem: { userId: session.user.id },
        createdAt: { gte: dayStart },
      },
    });

    if (todayCount >= dailyLimit) {
      return NextResponse.json(
        { error: `Daily comparison limit reached (${dailyLimit}). Upgrade for more.`, limit: dailyLimit, resetAt: new Date(dayStart.getTime() + 86_400_000) },
        { status: 429 }
      );
    }

    const problem = await prisma.problem.findFirst({
      where: { id, userId: session.user.id },
    });
    if (!problem) return NextResponse.json({ error: "Problem not found" }, { status: 404 });

    // Compare costs 3 credits for FREE; budget gate for PRO; bypass for ENTERPRISE.
    const charge = await chargeAi({ userId: session.user.id, operation: "compare" });
    if (!charge.ok) {
      const err = chargeErrorResponse(charge);
      return NextResponse.json(err.body, { status: err.status });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { customAiProvider: true, customApiKey: true, customApiUrl: true, customApiModel: true },
    });

    // Generate N approaches in parallel, handle partial failures
    const results = await Promise.allSettled(
      Array.from({ length: count }, (_, i) =>
        generateApproach(problem.title, nodeDescription, i, user)
      )
    );

    const variants = await Promise.all(
      results
        .filter((r): r is PromiseFulfilledResult<Record<string, unknown>> => r.status === "fulfilled")
        .map((r) =>
          prisma.solutionVariant.create({
            data: {
              problemId: id,
              nodeId,
              approach: (r.value.title as string) ?? "Approach",
              content: r.value as Record<string, string>,
            },
          })
        )
    );

    return NextResponse.json({ variants }, { status: 201 });
  } catch (error) {
    console.error("Error comparing solutions:", error);
    return NextResponse.json({ error: "Failed to generate comparison" }, { status: 500 });
  }
}
