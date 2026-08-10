import { prisma } from "@/lib/prisma";
import type { CreditTransactionType, Prisma } from "@prisma/client";

export const FREE_MONTHLY_GRANT = 10;

export const CREDIT_COSTS = {
  decompose: 1,
  solution: 1,
  chat: 1,
  compare: 3,
} as const;

export type CreditOperation = keyof typeof CREDIT_COSTS;

export type DeductResult =
  | { ok: true; remaining: number }
  | { ok: false; reason: "insufficient_credits"; remaining: number };

export async function getBalance(userId: string): Promise<number> {
  const row = await prisma.creditBalance.findUnique({ where: { userId } });
  return row?.credits ?? 0;
}

// Atomic credit deduction.
//
// Uses an interactive transaction with SERIALIZABLE isolation so concurrent
// AI calls cannot both pass the `>= cost` check and overdraw. The conditional
// updateMany acts as the row guard: it only updates when credits >= cost,
// and we treat 0 rows affected as "lost the race / insufficient".
//
// externalId provides idempotency: replaying the same request id will return
// the original outcome without double-deducting.
export async function deductCredits(params: {
  userId: string;
  operation: CreditOperation;
  externalId?: string;
  description?: string;
}): Promise<DeductResult> {
  const cost = CREDIT_COSTS[params.operation];
  if (cost <= 0) {
    return { ok: true, remaining: await getBalance(params.userId) };
  }

  // Idempotency short-circuit — check INSIDE the transaction to prevent races
  return prisma.$transaction(
    async (tx) => {
      if (params.externalId) {
        const existing = await tx.creditTransaction.findUnique({
          where: { externalId: params.externalId },
        });
        if (existing) {
          const balance = await tx.creditBalance.findUnique({
            where: { userId: params.userId },
          });
          return { ok: true as const, remaining: balance?.credits ?? 0 };
        }
      }

      // Ensure a row exists (first-time users).
      await tx.creditBalance.upsert({
        where: { userId: params.userId },
        update: {},
        create: { userId: params.userId, credits: 0 },
      });

      const result = await tx.creditBalance.updateMany({
        where: { userId: params.userId, credits: { gte: cost } },
        data: { credits: { decrement: cost } },
      });

      if (result.count === 0) {
        const balance = await tx.creditBalance.findUnique({
          where: { userId: params.userId },
        });
        return {
          ok: false as const,
          reason: "insufficient_credits" as const,
          remaining: balance?.credits ?? 0,
        };
      }

      await tx.creditTransaction.create({
        data: {
          userId: params.userId,
          amount: -cost,
          type: "USAGE",
          description: params.description ?? `AI ${params.operation}`,
          externalId: params.externalId,
        },
      });

      const after = await tx.creditBalance.findUnique({
        where: { userId: params.userId },
      });
      return { ok: true as const, remaining: after?.credits ?? 0 };
    },
    { isolationLevel: "Serializable" as Prisma.TransactionIsolationLevel }
  );
}

// Atomic credit refund — inverse of deductCredits. Used when an AI stream
// fails after credits were already charged.
export async function refundCredits(params: {
  userId: string;
  operation: CreditOperation;
  externalId?: string;
}): Promise<number> {
  const cost = CREDIT_COSTS[params.operation];
  if (cost <= 0) return getBalance(params.userId);

  const refundExternalId = params.externalId ? `refund:${params.externalId}` : undefined;

  return prisma.$transaction(async (tx) => {
    // Idempotency: don't double-refund
    if (refundExternalId) {
      const existing = await tx.creditTransaction.findUnique({
        where: { externalId: refundExternalId },
      });
      if (existing) {
        const balance = await tx.creditBalance.findUnique({
          where: { userId: params.userId },
        });
        return balance?.credits ?? 0;
      }
    }

    await tx.creditBalance.upsert({
      where: { userId: params.userId },
      update: { credits: { increment: cost } },
      create: { userId: params.userId, credits: cost },
    });

    await tx.creditTransaction.create({
      data: {
        userId: params.userId,
        amount: cost,
        type: "REFUND",
        description: `Refund: AI ${params.operation} (stream failed)`,
        externalId: refundExternalId,
      },
    });

    const after = await tx.creditBalance.findUnique({
      where: { userId: params.userId },
    });
    return after?.credits ?? 0;
  });
}

export async function grantCredits(params: {
  userId: string;
  amount: number;
  type: CreditTransactionType;
  description?: string;
  externalId?: string;
  metadata?: Prisma.InputJsonValue;
}): Promise<number> {
  if (params.amount <= 0) return getBalance(params.userId);

  if (params.externalId) {
    const existing = await prisma.creditTransaction.findUnique({
      where: { externalId: params.externalId },
    });
    if (existing) return getBalance(params.userId);
  }

  return prisma.$transaction(async (tx) => {
    await tx.creditBalance.upsert({
      where: { userId: params.userId },
      update: { credits: { increment: params.amount } },
      create: { userId: params.userId, credits: params.amount },
    });

    await tx.creditTransaction.create({
      data: {
        userId: params.userId,
        amount: params.amount,
        type: params.type,
        description: params.description,
        externalId: params.externalId,
        metadata: params.metadata,
      },
    });

    const after = await tx.creditBalance.findUnique({
      where: { userId: params.userId },
    });
    return after?.credits ?? 0;
  });
}

// Stripe one-time credit packs.
export const CREDIT_PACKS = {
  pack_100: { credits: 100, priceCents: 500, label: "100 credits" },
  pack_500: { credits: 500, priceCents: 2000, label: "500 credits" },
  pack_1000: { credits: 1000, priceCents: 3500, label: "1,000 credits" },
} as const;

export type CreditPackId = keyof typeof CREDIT_PACKS;

export function isCreditPackId(value: string): value is CreditPackId {
  return value in CREDIT_PACKS;
}
