import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { decomposeProblemWithUsage } from "@/lib/claude";
import { chargeAi, chargeErrorResponse } from "@/lib/billing-guard";
import { logAiUsage } from "@/lib/ai-usage-logger";
import { canUserCreateProblem } from "@/lib/permissions";
import { handleApiError } from "@/lib/api-error";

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

    // Check subscription limits using shared permission helper
    const limit = await canUserCreateProblem(session.user.id);
    if (!limit.allowed) {
      return NextResponse.json({ error: limit.reason }, { status: 403 });
    }

    // AI charge (credits for FREE, budget gate for PRO, bypass for ENTERPRISE)
    const requestId = `decompose-${session.user.id}-${Date.now()}`;
    const charge = await chargeAi({
      userId: session.user.id,
      operation: "decompose",
      externalId: requestId,
    });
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

    // Log AI usage (fire-and-forget to prevent blocking on DB errors)
    logAiUsage({
      userId: session.user.id,
      model: result.usage.model,
      provider: result.usage.provider,
      inputTokens: result.usage.inputTokens,
      outputTokens: result.usage.outputTokens,
      operation: "decompose",
    }).catch(() => {});

    // Create problem in database
    const problem = await prisma.problem.create({
      data: {
        title,
        description,
        treeData: result.tree as unknown as Prisma.InputJsonValue,
        userId: session.user.id,
        status: "DRAFT",
      },
    });

    return NextResponse.json(problem);
  } catch (error) {
    return handleApiError(error, "POST /api/problems");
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
    if (cursor) {
      const cursorDate = new Date(cursor);
      if (isNaN(cursorDate.getTime())) {
        return NextResponse.json({ error: "Invalid cursor" }, { status: 400 });
      }
      where.updatedAt = { lt: cursorDate };
    }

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
    return handleApiError(error, "GET /api/problems");
  }
}
