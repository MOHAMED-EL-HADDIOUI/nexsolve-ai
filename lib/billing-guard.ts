import { prisma } from "@/lib/prisma";
import { deductCredits, type CreditOperation } from "@/lib/credits";
import { getUserSubscriptionTier } from "@/lib/permissions";
import { MONTHLY_BUDGET_USD } from "@/lib/ai-costs";
import { logger } from "@/lib/logger";

export type ChargeOk = { ok: true; remaining?: number; tier: string };
export type ChargeFail =
  | { ok: false; reason: "insufficient_credits"; remaining: number; tier: "FREE" }
  | { ok: false; reason: "monthly_budget_exceeded"; blockedAt: Date; tier: "PRO" };

export type ChargeResult = ChargeOk | ChargeFail;

// Single gate for every AI-consuming endpoint.
//
//   ENTERPRISE → bypass everything.
//   PRO        → real-time cumulative cost check against MonthlyBudget.
//                Falls back to blockedAt flag (set by cron) as secondary check.
//   FREE       → atomic credit deduction. 0 credits → 402.
//
// `externalId` lets the caller make the charge idempotent (e.g., pass the
// request id so a retried POST doesn't double-debit).
export async function chargeAi(params: {
  userId: string;
  operation: CreditOperation;
  externalId?: string;
}): Promise<ChargeResult> {
  const tier = await getUserSubscriptionTier(params.userId);

  if (tier === "ENTERPRISE") {
    return { ok: true, tier };
  }

  if (tier === "PRO") {
    const month = new Date().toISOString().slice(0, 7);

    // Real-time cumulative cost check: query MonthlyBudget (updated by logAiUsage).
    const budget = await prisma.monthlyBudget.findUnique({
      where: { userId_month: { userId: params.userId, month } },
      select: { blockedAt: true, totalCost: true },
    });

    // Check blockedAt (cron-driven secondary enforcement)
    if (budget?.blockedAt) {
      return {
        ok: false,
        reason: "monthly_budget_exceeded",
        blockedAt: budget.blockedAt,
        tier: "PRO",
      };
    }

    // Proactive real-time check: if spend already exceeds the monthly cap,
    // block immediately and set the blockedAt flag for future calls.
    const monthlyCap = MONTHLY_BUDGET_USD.PRO || 5.0;
    if (budget && Number(budget.totalCost) >= monthlyCap) {
      logger.warn("PRO budget exceeded — hard blocking", {
        userId: params.userId,
        month,
        totalCost: Number(budget.totalCost),
        cap: monthlyCap,
      });

      // Set blockedAt so cron and future checks also catch this
      await prisma.monthlyBudget.update({
        where: { userId_month: { userId: params.userId, month } },
        data: { blockedAt: new Date() },
      });

      return {
        ok: false,
        reason: "monthly_budget_exceeded",
        blockedAt: new Date(),
        tier: "PRO",
      };
    }

    return { ok: true, tier };
  }

  // FREE
  const result = await deductCredits({
    userId: params.userId,
    operation: params.operation,
    externalId: params.externalId,
  });
  if (!result.ok) {
    return {
      ok: false,
      reason: "insufficient_credits",
      remaining: result.remaining,
      tier: "FREE",
    };
  }
  return { ok: true, remaining: result.remaining, tier: "FREE" };
}

// Standardized HTTP response shape for callers that don't want to switch on
// the discriminant themselves. Returns null on success.
export function chargeErrorResponse(result: ChargeFail): {
  status: number;
  body: Record<string, unknown>;
} {
  if (result.reason === "insufficient_credits") {
    return {
      status: 402,
      body: {
        error: "Out of AI credits. Upgrade to PRO or buy a credit pack.",
        reason: result.reason,
        remaining: result.remaining,
        tier: result.tier,
      },
    };
  }
  return {
    status: 429,
    body: {
      error: "Monthly AI budget exceeded. Resets next month.",
      reason: result.reason,
      blockedAt: result.blockedAt.toISOString(),
      tier: result.tier,
    },
  };
}
