import { describe, it, expect, beforeEach, vi } from "vitest";

// All state hoisted so vi.mock factories can reference it.
const { state, prismaMock, permsMock } = vi.hoisted(() => {
  const s = {
    tier: "FREE" as "FREE" | "PRO" | "ENTERPRISE",
    balance: 0,
    blockedAt: null as Date | null,
    transactionsLog: [] as Array<{ amount: number; type: string }>,
    existingExternalIds: new Set<string>(),
  };

  const tx = {
    creditBalance: {
      upsert: vi.fn(
        async ({
          where,
          update,
          create,
        }: {
          where: { userId: string };
          update: { credits?: { increment?: number } };
          create?: { credits?: number };
        }) => {
          if (update?.credits?.increment) s.balance += update.credits.increment;
          else if (s.balance === 0 && create) s.balance = create.credits ?? 0;
          return { userId: where.userId, credits: s.balance };
        }
      ),
      updateMany: vi.fn(
        async ({
          where,
          data,
        }: {
          where: { credits?: { gte?: number } };
          data: { credits?: { decrement?: number } };
        }) => {
          const need = data.credits?.decrement ?? 0;
          const guard = where.credits?.gte ?? 0;
          if (s.balance >= guard) {
            s.balance -= need;
            return { count: 1 };
          }
          return { count: 0 };
        }
      ),
      findUnique: vi.fn(async ({ where }: { where: { userId: string } }) => ({
        userId: where.userId,
        credits: s.balance,
      })),
    },
    creditTransaction: {
      create: vi.fn(async ({ data }: { data: { amount: number; type: string } }) => {
        s.transactionsLog.push(data);
        return data;
      }),
    },
  };

  const prisma = {
    creditBalance: tx.creditBalance,
    creditTransaction: {
      ...tx.creditTransaction,
      findUnique: vi.fn(async ({ where }: { where: { externalId: string } }) =>
        s.existingExternalIds.has(where.externalId)
          ? { id: "existing", externalId: where.externalId }
          : null
      ),
    },
    monthlyBudget: {
      findUnique: vi.fn(async () => (s.blockedAt ? { blockedAt: s.blockedAt } : null)),
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    $transaction: vi.fn(async (cb: any) => cb(tx)),
  };

  const perms = {
    getUserSubscriptionTier: vi.fn(async () => s.tier),
  };

  return { state: s, prismaMock: prisma, permsMock: perms };
});

vi.mock("@/lib/prisma", () => ({ prisma: prismaMock }));
vi.mock("@/lib/permissions", () => permsMock);

import { chargeAi, chargeErrorResponse } from "../../lib/billing-guard";

beforeEach(() => {
  state.tier = "FREE";
  state.balance = 0;
  state.blockedAt = null;
  state.transactionsLog = [];
  state.existingExternalIds.clear();
});

describe("chargeAi", () => {
  it("ENTERPRISE: bypasses credits and budget", async () => {
    state.tier = "ENTERPRISE";
    state.balance = 0; // would normally fail
    state.blockedAt = new Date(); // would normally block PRO
    const result = await chargeAi({ userId: "u1", operation: "compare" });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.tier).toBe("ENTERPRISE");
    expect(state.transactionsLog).toHaveLength(0); // no credit deduction
  });

  it("PRO: passes when monthly budget is clean", async () => {
    state.tier = "PRO";
    const result = await chargeAi({ userId: "u1", operation: "chat" });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.tier).toBe("PRO");
    expect(state.transactionsLog).toHaveLength(0); // PRO doesn't burn credits
  });

  it("PRO: blocked when MonthlyBudget.blockedAt is set", async () => {
    state.tier = "PRO";
    state.blockedAt = new Date("2026-05-15");
    const result = await chargeAi({ userId: "u1", operation: "chat" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toBe("monthly_budget_exceeded");
      expect(result.tier).toBe("PRO");
    }
  });

  it("FREE: succeeds when balance is sufficient and debits 1 credit", async () => {
    state.tier = "FREE";
    state.balance = 5;
    const result = await chargeAi({ userId: "u1", operation: "decompose" });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.remaining).toBe(4);
    expect(state.transactionsLog[0].amount).toBe(-1);
  });

  it("FREE: returns 402 payload via chargeErrorResponse when out of credits", async () => {
    state.tier = "FREE";
    state.balance = 0;
    const result = await chargeAi({ userId: "u1", operation: "compare" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      const err = chargeErrorResponse(result);
      expect(err.status).toBe(402);
      expect(err.body).toMatchObject({ reason: "insufficient_credits", tier: "FREE" });
    }
  });

  it("compare costs 3 credits (not 1)", async () => {
    state.tier = "FREE";
    state.balance = 5;
    const result = await chargeAi({ userId: "u1", operation: "compare" });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.remaining).toBe(2);
  });
});
