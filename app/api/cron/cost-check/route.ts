import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Per-tier monthly AI spend caps (USD). PRO users have a soft cap; if they
// exceed it we warn at 80% and block at 100%.
const TIER_BUDGET: Record<string, number> = {
  FREE: 0,
  PRO: 5,
  ENTERPRISE: Number.POSITIVE_INFINITY,
};

export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization") ?? "";
  if (!process.env.CRON_SECRET || auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const month = new Date().toISOString().slice(0, 7);
  const startOfMonth = new Date(`${month}-01T00:00:00.000Z`);

  // Aggregate AI spend per user this month.
  const agg = await prisma.aiUsageLog.groupBy({
    by: ["userId"],
    where: { createdAt: { gte: startOfMonth } },
    _sum: { cost: true, inputTokens: true, outputTokens: true },
  });

  const warned: string[] = [];
  const blocked: string[] = [];

  for (const row of agg) {
    const totalCost = Number(row._sum.cost ?? 0);
    const tokenCount = (row._sum.inputTokens ?? 0) + (row._sum.outputTokens ?? 0);

    const sub = await prisma.subscription.findFirst({
      where: { userId: row.userId, status: "ACTIVE" },
      orderBy: { updatedAt: "desc" },
      select: { tier: true },
    });
    const tier = sub?.tier ?? "FREE";
    const budget = TIER_BUDGET[tier];

    const shouldWarn = budget > 0 && Number.isFinite(budget) && totalCost >= budget * 0.8;
    const shouldBlock = budget > 0 && Number.isFinite(budget) && totalCost >= budget;

    const existing = await prisma.monthlyBudget.findUnique({
      where: { userId_month: { userId: row.userId, month } },
    });

    await prisma.monthlyBudget.upsert({
      where: { userId_month: { userId: row.userId, month } },
      update: {
        totalCost,
        tokenCount,
        warnedAt: shouldWarn && !existing?.warnedAt ? new Date() : existing?.warnedAt,
        blockedAt: shouldBlock && !existing?.blockedAt ? new Date() : existing?.blockedAt,
      },
      create: {
        userId: row.userId,
        month,
        totalCost,
        tokenCount,
        warnedAt: shouldWarn ? new Date() : null,
        blockedAt: shouldBlock ? new Date() : null,
      },
    });

    // First-time crossings: create an in-app notification so the user
    // sees it next time they open the dashboard. Idempotent — we only
    // fire on the transition (existing.warnedAt was null and now isn't).
    if (shouldBlock && !existing?.blockedAt) {
      blocked.push(row.userId);
      await prisma.notification.create({
        data: {
          userId: row.userId,
          type: "budget_blocked",
          title: "Monthly AI budget reached",
          message: `You hit your $${budget} monthly AI cap. AI requests are paused until next month, or upgrade to Enterprise.`,
          link: "/dashboard/settings/billing",
        },
      });
    } else if (shouldWarn && !existing?.warnedAt) {
      warned.push(row.userId);
      await prisma.notification.create({
        data: {
          userId: row.userId,
          type: "budget_warning",
          title: "Approaching monthly AI budget",
          message: `You've used 80% of your $${budget} monthly AI spend. Top up or upgrade to avoid interruption.`,
          link: "/dashboard/settings/billing",
        },
      });
    }
  }

  return NextResponse.json({ month, warned, blocked, scanned: agg.length });
}
