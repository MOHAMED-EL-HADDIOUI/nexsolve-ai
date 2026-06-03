// Cost per 1M tokens in USD (input / output)
const MODEL_COSTS: Record<string, { input: number; output: number }> = {
  "claude-sonnet-4-20250514": { input: 3.0,  output: 15.0  },
  "claude-opus-4-5":           { input: 15.0, output: 75.0  },
  "claude-haiku-4-5":          { input: 0.25, output: 1.25  },
  "gpt-4o":                    { input: 2.5,  output: 10.0  },
  "gpt-4o-mini":               { input: 0.15, output: 0.60  },
  "gpt-4-turbo-preview":       { input: 10.0, output: 30.0  },
  "gemini-2.5-flash":          { input: 0.075, output: 0.30 },
};

const DEFAULT_COST = { input: 3.0, output: 15.0 };

export interface CostOverrides {
  /** User-specified cost per 1M input tokens (USD). */
  customInputCostPerM?: number | null;
  /** User-specified cost per 1M output tokens (USD). */
  customOutputCostPerM?: number | null;
}

export function calculateCost(
  model: string,
  inputTokens: number,
  outputTokens: number,
  overrides?: CostOverrides,
): number {
  // If user has specified custom cost overrides, use those directly.
  // This prevents self-hosted/custom models from being billed at expensive default rates.
  if (overrides?.customInputCostPerM != null && overrides?.customOutputCostPerM != null) {
    return (
      (inputTokens / 1_000_000) * overrides.customInputCostPerM +
      (outputTokens / 1_000_000) * overrides.customOutputCostPerM
    );
  }

  // Match by longest prefix to disambiguate "gpt-4o-mini" from "gpt-4o", etc.
  const sortedKeys = Object.keys(MODEL_COSTS).sort((a, b) => b.length - a.length);
  const key = sortedKeys.find((k) => model.startsWith(k));
  const costs = key ? MODEL_COSTS[key] : DEFAULT_COST;

  return (
    (inputTokens / 1_000_000) * costs.input +
    (outputTokens / 1_000_000) * costs.output
  );
}

// Monthly budget caps in USD
export const MONTHLY_BUDGET_USD: Record<string, number> = {
  FREE:       0,      // free tier uses a shared pool
  PRO:        5.0,
  ENTERPRISE: 999_999,
};
