import { prisma } from "@/lib/prisma";
import { cache, TTL } from "@/lib/cache";

export type TeamAction = "read" | "write" | "admin";

const ROLE_PERMISSIONS: Record<string, TeamAction[]> = {
  OWNER: ["read", "write", "admin"],
  EDITOR: ["read", "write"],
  VIEWER: ["read"],
};

export async function hasTeamPermission(
  userId: string,
  teamId: string,
  action: TeamAction
): Promise<boolean> {
  const cacheKey = `team-perm:${teamId}:${userId}`;
  let role = cache.get<string>(cacheKey);
  if (!role) {
    const member = await prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId, userId } },
      select: { role: true },
    });
    if (!member) return false;
    role = member.role;
    cache.set(cacheKey, role, TTL.MEDIUM);
  }
  return ROLE_PERMISSIONS[role]?.includes(action) ?? false;
}

export async function requireTeamPermission(
  userId: string,
  teamId: string,
  action: TeamAction
): Promise<void> {
  const allowed = await hasTeamPermission(userId, teamId, action);
  if (!allowed) throw new Error("FORBIDDEN");
}

export async function canUserAccessProblem(
  userId: string,
  problemId: string
): Promise<boolean> {
  const problem = await prisma.problem.findFirst({
    where: {
      id: problemId,
      OR: [
        { userId },
        { team: { members: { some: { userId } } } },
      ],
    },
    select: { id: true },
  });

  return problem !== null;
}

export async function getUserSubscriptionTier(userId: string): Promise<string> {
  const cacheKey = `sub-tier:${userId}`;
  const cached = cache.get<string>(cacheKey);
  if (cached) return cached;

  const subscription = await prisma.subscription.findFirst({
    where: {
      userId,
      status: "ACTIVE", // Only consider active subscriptions
    },
    select: { tier: true },
  });
  const tier = subscription?.tier ?? "FREE";
  cache.set(cacheKey, tier, TTL.MEDIUM);
  return tier;
}

export async function canUserCreateProblem(userId: string): Promise<{
  allowed: boolean;
  reason?: string;
}> {

  const tier = await getUserSubscriptionTier(userId);

  if (tier !== "FREE") {
    return { allowed: true };
  }

  // Check free tier limit — rolling 30-day window
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const problemCount = await prisma.problem.count({
    where: {
      userId,
      createdAt: { gte: thirtyDaysAgo },
    },
  });

  if (problemCount >= 3) {
    return {
      allowed: false,
      reason: "Free tier limit reached (3 problems/month). Upgrade to Pro for unlimited problems.",
    };
  }

  return { allowed: true };
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validatePassword(password: string): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters long");
  }

  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain at least one uppercase letter");
  }

  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain at least one lowercase letter");
  }

  if (!/[0-9]/.test(password)) {
    errors.push("Password must contain at least one number");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, "") // Remove potential HTML tags
    .replace(/javascript:/gi, "") // Remove javascript: protocol
    .replace(/on\w+\s*=/gi, "") // Remove event handlers
    .substring(0, 10000); // Limit length
}
