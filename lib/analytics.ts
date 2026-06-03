import { prisma } from "@/lib/prisma";

export type AnalyticsEventType =
  | "problem_created"
  | "solution_generated"
  | "node_completed"
  | "login"
  | "template_used"
  | "export_downloaded"
  | "share_created";

export async function trackEvent(
  userId: string,
  type: AnalyticsEventType,
  metadata: Record<string, unknown> = {},
  teamId?: string
) {
  try {
    await prisma.analyticsEvent.create({
      data: { userId, teamId, type, metadata: metadata as Record<string, string> },
    });
  } catch {
    // Analytics failures must never crash request handlers
  }
}

export function calculateStreak(dates: Date[]): number {
  if (dates.length === 0) return 0;

  const sorted = [...dates].sort((a, b) => b.getTime() - a.getTime());
  const dayMs = 86_400_000;

  const todayNorm = Math.floor(Date.now() / dayMs);
  const firstNorm = Math.floor(sorted[0].getTime() / dayMs);

  // Streak must include today or yesterday
  if (todayNorm - firstNorm > 1) return 0;

  const uniqueDays = new Set(sorted.map((d) => Math.floor(d.getTime() / dayMs)));
  let streak = 0;
  let cursor = todayNorm;

  while (uniqueDays.has(cursor) || uniqueDays.has(cursor - 1)) {
    if (uniqueDays.has(cursor)) {
      streak++;
      cursor--;
    } else {
      break;
    }
  }

  return streak;
}
