import { describe, it, expect, beforeEach, vi } from "vitest";

// vi.hoisted runs before module imports, so the mock factory can safely
// reference these.
const { txState, txClient, mockPrisma } = vi.hoisted(() => {
  const state = {
    balance: { credits: 0 },
    transactionsLog: [] as Array<{ amount: number; type: string; externalId?: string }>,
    existingExternalIds: new Set<string>(),
  };

  const client = {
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
          if (update?.credits?.increment) {
            state.balance.credits += update.credits.increment;
          } else if (state.balance.credits === 0 && create) {
            state.balance.credits = create.credits ?? 0;
          }
          return { userId: where.userId, credits: state.balance.credits };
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
          if (state.balance.credits >= guard) {
            state.balance.credits -= need;
            return { count: 1 };
          }
          return { count: 0 };
        }
      ),
      findUnique: vi.fn(async ({ where }: { where: { userId: string } }) => ({
        userId: where.userId,
        credits: state.balance.credits,
      })),
    },
    creditTransaction: {
      create: vi.fn(
        async ({ data }: { data: { amount: number; type: string; externalId?: string } }) => {
          state.transactionsLog.push(data);
          return data;
        }
      ),
      findUnique: vi.fn(async ({ where }: { where: { externalId: string } }) =>
        state.existingExternalIds.has(where.externalId)
          ? { id: "existing", externalId: where.externalId }
          : null
      ),
    },
  };

  const prisma = {
    creditBalance: client.creditBalance,
    creditTransaction: {
      ...client.creditTransaction,
      findUnique: vi.fn(async ({ where }: { where: { externalId: string } }) =>
        state.existingExternalIds.has(where.externalId)
          ? { id: "existing", externalId: where.externalId }
          : null
      ),
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    $transaction: vi.fn(async (cb: any) => cb(client)),
  };

  return { txState: state, txClient: client, mockPrisma: prisma };
});

vi.mock("@/lib/prisma", () => ({ prisma: mockPrisma }));

import { deductCredits, grantCredits } from "../../lib/credits";

beforeEach(() => {
  txState.balance.credits = 0;
  txState.transactionsLog = [];
  txState.existingExternalIds.clear();
});

describe("grantCredits", () => {
  it("adds credits and logs a transaction", async () => {
    const after = await grantCredits({ userId: "u1", amount: 10, type: "MONTHLY_RESET" });
    expect(after).toBe(10);
    expect(txState.transactionsLog).toHaveLength(1);
    expect(txState.transactionsLog[0]).toMatchObject({ amount: 10, type: "MONTHLY_RESET" });
  });

  it("is idempotent on externalId", async () => {
    txState.existingExternalIds.add("stripe_session_1");
    const after = await grantCredits({
      userId: "u1",
      amount: 100,
      type: "PURCHASE",
      externalId: "stripe_session_1",
    });
    expect(after).toBe(0); // no grant applied
    expect(txState.transactionsLog).toHaveLength(0);
  });
});

describe("deductCredits", () => {
  it("succeeds when balance is sufficient", async () => {
    txState.balance.credits = 5;
    const result = await deductCredits({ userId: "u1", operation: "decompose" });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.remaining).toBe(4);
    expect(txState.transactionsLog[0].amount).toBe(-1);
  });

  it("fails atomically when balance is insufficient", async () => {
    txState.balance.credits = 1; // compare costs 3
    const result = await deductCredits({ userId: "u1", operation: "compare" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toBe("insufficient_credits");
      expect(result.remaining).toBe(1);
    }
    expect(txState.transactionsLog).toHaveLength(0);
    expect(txState.balance.credits).toBe(1);
  });

  it("is idempotent on externalId", async () => {
    txState.balance.credits = 10;
    txState.existingExternalIds.add("req_xyz");
    const result = await deductCredits({
      userId: "u1",
      operation: "decompose",
      externalId: "req_xyz",
    });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.remaining).toBe(10); // unchanged
    expect(txState.transactionsLog).toHaveLength(0);
  });

  // Avoid "unused" warning under noUnusedLocals when txClient is referenced.
  it("uses the shared transaction client", () => {
    expect(txClient).toBeDefined();
  });
});
