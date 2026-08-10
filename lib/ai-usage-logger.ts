import { prisma } from "@/lib/prisma";
import { Decimal } from "@prisma/client/runtime/library";

// Single source of truth for token costs per million tokens (as of 2026).
// Keep in sync with lib/ai-costs.ts — both should use these values.
export const TOKEN_COSTS: Record<string, Record<string, { input: number; output: number }>> = {
  anthropic: {
    "claude-sonnet-4-20250514": { input: 3.0, output: 15.0 },
    "claude-opus-4-20250514": { input: 15.0, output: 75.0 },
    "claude-haiku-4-20250514": { input: 0.25, output: 1.25 },
  },
  openai: {
    "gpt-4-turbo-preview": { input: 10.0, output: 30.0 },
    "gpt-4": { input: 30.0, output: 60.0 },
    "gpt-4o": { input: 2.5, output: 10.0 },
    "gpt-4o-mini": { input: 0.15, output: 0.6 },
    "gpt-3.5-turbo": { input: 0.5, output: 1.5 },
  },
  google: {
    "gemini-2.5-flash": { input: 0.075, output: 0.3 },
    "gemini-2.0-pro": { input: 1.25, output: 5.0 },
  },
};

const CONSERVATIVE_DEFAULT = { input: 3.0, output: 15.0 };

export function calculateCost(
  provider: string,
  model: string,
  inputTokens: number,
  outputTokens: number
): number {
  const providerCosts = TOKEN_COSTS[provider];
  if (!providerCosts) {
    return (
      (inputTokens * CONSERVATIVE_DEFAULT.input + outputTokens * CONSERVATIVE_DEFAULT.output) /
      1_000_000
    );
  }

  // Match by longest prefix to disambiguate "gpt-4o-mini" from "gpt-4o"
  const sortedKeys = Object.keys(providerCosts).sort((a, b) => b.length - a.length);
  const key = sortedKeys.find((k) => model.startsWith(k));
  const modelCosts = key ? providerCosts[key] : CONSERVATIVE_DEFAULT;

  return (inputTokens * modelCosts.input + outputTokens * modelCosts.output) / 1_000_000;
}

export interface LogAiUsageParams {
  userId: string;
  model: string;
  provider: string;
  inputTokens: number;
  outputTokens: number;
  operation: string; // "decompose", "solution", "chat", "compare"
}

export async function logAiUsage(params: LogAiUsageParams): Promise<void> {
  const cost = calculateCost(
    params.provider,
    params.model,
    params.inputTokens,
    params.outputTokens
  );

  await prisma.aiUsageLog.create({
    data: {
      userId: params.userId,
      model: params.model,
      inputTokens: params.inputTokens,
      outputTokens: params.outputTokens,
      cost: new Decimal(cost),
      operation: params.operation,
    },
  });

  // Update monthly budget tracking for PRO/ENTERPRISE users
  const month = new Date().toISOString().slice(0, 7); // "YYYY-MM"
  await prisma.monthlyBudget.upsert({
    where: {
      userId_month: {
        userId: params.userId,
        month,
      },
    },
    create: {
      userId: params.userId,
      month,
      totalCost: new Decimal(cost),
      tokenCount: params.inputTokens + params.outputTokens,
    },
    update: {
      totalCost: {
        increment: new Decimal(cost),
      },
      tokenCount: {
        increment: params.inputTokens + params.outputTokens,
      },
      updatedAt: new Date(),
    },
  });
}
