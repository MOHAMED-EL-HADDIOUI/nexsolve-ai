import { describe, it, expect } from "vitest";
import { calculateCost } from "../../lib/ai-costs";

describe("calculateCost", () => {
  it("calculates correct cost for Claude Sonnet", () => {
    // 1M input tokens @ $3/M + 500k output @ $15/M
    const cost = calculateCost("claude-sonnet-4-20250514", 1_000_000, 500_000);
    expect(cost).toBeCloseTo(3.0 + 7.5, 5); // $10.50
  });

  it("returns near-zero for small token counts", () => {
    const cost = calculateCost("gpt-4o-mini", 100, 200);
    expect(cost).toBeGreaterThan(0);
    expect(cost).toBeLessThan(0.001);
  });

  it("uses default cost for unknown model", () => {
    const cost = calculateCost("unknown-model-xyz", 1_000_000, 1_000_000);
    expect(cost).toBeGreaterThan(0);
  });

  it("cost is higher for more tokens", () => {
    const low = calculateCost("gpt-4o", 100, 100);
    const high = calculateCost("gpt-4o", 1_000_000, 1_000_000);
    expect(high).toBeGreaterThan(low);
  });
});
