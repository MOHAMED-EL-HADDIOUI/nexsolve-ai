import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { decomposeProblemWithUsage } from "@/lib/claude";
import { chargeAi, chargeErrorResponse } from "@/lib/billing-guard";
import { logAiUsage } from "@/lib/ai-usage-logger";

const createSchema = z.object({
  title: z.string().min(1).max(300),
  description: z.string().min(1).max(10_000),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = createSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const { title, description } = parsed.data;

    // Check subscription limits
    const subscription = await prisma.subscription.findFirst({
      where: { userId: session.user.id },
    });

    const tier = subscription?.tier || "FREE";

    if (tier === "FREE") {
      const currentMonth = new Date();
      currentMonth.setDate(1);
      currentMonth.setHours(0, 0, 0, 0);

      const problemCount = await prisma.problem.count({
        where: {
          userId: session.user.id,
          createdAt: {
            gte: currentMonth,
          },
        },
      });

      if (problemCount >= 3) {
        return NextResponse.json(
          { error: "Free tier limit reached. Upgrade to Pro for unlimited problems." },
          { status: 403 }
        );
      }
    }

    // AI charge (credits for FREE, budget gate for PRO, bypass for ENTERPRISE)
    const charge = await chargeAi({ userId: session.user.id, operation: "decompose" });
    if (!charge.ok) {
      const err = chargeErrorResponse(charge);
      return NextResponse.json(err.body, { status: err.status });
    }

    // Fetch user custom AI configuration
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        customAiProvider: true,
        customApiKey: true,
        customApiUrl: true,
        customApiModel: true,
      },
    });

    // Decompose problem using custom/default AI
    const result = await decomposeProblemWithUsage(description, {
      customAiProvider: user?.customAiProvider,
      customApiKey: user?.customApiKey,
      customApiUrl: user?.customApiUrl,
      customApiModel: user?.customApiModel,
    });

    // Log AI usage
    await logAiUsage({
      userId: session.user.id,
      model: result.usage.model,
      provider: result.usage.provider,
      inputTokens: result.usage.inputTokens,
      outputTokens: result.usage.outputTokens,
      operation: "decompose",
    });

    // Create problem in database
    const problem = await prisma.problem.create({
      data: {
        title,
        description,
        treeData: result.tree as any,
        userId: session.user.id,
        status: "DRAFT",
      },
    });

    return NextResponse.json(problem);
  } catch (error) {
    console.error("Error creating problem:", error);
    return NextResponse.json({ error: "Failed to create problem" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const cursor = searchParams.get("cursor"); // last updatedAt ISO string
    const limit = Math.min(parseInt(searchParams.get("limit") ?? "20", 10), 100);

    const where: Record<string, unknown> = { userId: session.user.id };
    if (status) where.status = status;
    if (cursor) where.updatedAt = { lt: new Date(cursor) };

    const problems = await prisma.problem.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      take: limit + 1, // fetch one extra to know if there's a next page
      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    const hasMore = problems.length > limit;
    const items = hasMore ? problems.slice(0, limit) : problems;
    const nextCursor = hasMore ? items[items.length - 1].updatedAt.toISOString() : null;

    return NextResponse.json({ problems: items, nextCursor, hasMore });
  } catch (error) {
    console.error("Error fetching problems:", error);
    return NextResponse.json({ error: "Failed to fetch problems" }, { status: 500 });
  }
}
