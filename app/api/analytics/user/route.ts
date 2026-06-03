import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateStreak } from "@/lib/analytics";
import { unstable_cache } from "next/cache";

function buildChart(events: { createdAt: Date }[], days = 30) {
  const now = new Date();
  const result: { date: string; count: number }[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const label = d.toISOString().split("T")[0];
    const count = events.filter((e) => e.createdAt.toISOString().startsWith(label)).length;
    result.push({ date: label, count });
  }
  return result;
}

export async function GET(_req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86_400_000);
    const sevenDaysAgo = new Date(Date.now() - 7 * 86_400_000);
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const [
      totalProblems,
      problemsLast7d,
      problemsLast30d,
      problemEvents30d,
      solutionTotal,
      solutionLast30d,
      aiResponses,
      loginEvents,
      completedNodes,
    ] = await Promise.all([
      prisma.problem.count({ where: { userId } }),
      prisma.problem.count({ where: { userId, createdAt: { gte: sevenDaysAgo } } }),
      prisma.problem.count({ where: { userId, createdAt: { gte: thirtyDaysAgo } } }),
      prisma.analyticsEvent.findMany({
        where: { userId, type: "problem_created", createdAt: { gte: thirtyDaysAgo } },
        select: { createdAt: true },
      }),
      prisma.solution.count({ where: { problem: { userId } } }),
      prisma.solution.count({ where: { problem: { userId }, createdAt: { gte: thirtyDaysAgo } } }),
      prisma.aIResponse.findMany({
        where: { problem: { userId }, createdAt: { gte: monthStart } },
        select: { tokensUsed: true },
      }),
      prisma.analyticsEvent.findMany({
        where: { userId, type: "login" },
        select: { createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 60,
      }),
      prisma.activityLog.count({
        where: { userId, type: "status_changed", metadata: { path: ["newStatus"], equals: "COMPLETED" } },
      }),
    ]);

    const tokensThisMonth = aiResponses.reduce((acc, r) => acc + r.tokensUsed, 0);
    const streakDays = calculateStreak(loginEvents.map((e) => e.createdAt));
    const problemsChart = buildChart(problemEvents30d, 30);

    return NextResponse.json({
      problemsCreated: {
        total: totalProblems,
        last7d: problemsLast7d,
        last30d: problemsLast30d,
        chart: problemsChart,
      },
      solutionsGenerated: {
        total: solutionTotal,
        last30d: solutionLast30d,
      },
      aiTokensUsed: {
        total: tokensThisMonth,
        thisMonth: tokensThisMonth,
      },
      nodesCompleted: completedNodes,
      streakDays,
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}
