import { describe, it, expect } from "vitest";
import { getVariant } from "../../lib/ab-test";
import { EXPERIMENTS } from "../../lib/experiments";

describe("getVariant", () => {
  it("returns the control variant for anonymous users", () => {
    const v = getVariant("pricing_cta_copy", null);
    expect(v).toBe(EXPERIMENTS.pricing_cta_copy.variants[0].id);
  });

  it("is deterministic for the same (userId, experimentId)", () => {
    const userId = "user_abc_123";
    const a = getVariant("pricing_cta_copy", userId);
    const b = getVariant("pricing_cta_copy", userId);
    expect(a).toBe(b);
  });

  it("yields a valid variant id for any user", () => {
    const valid = new Set(EXPERIMENTS.pricing_cta_copy.variants.map((v) => v.id));
    for (let i = 0; i < 50; i++) {
      const v = getVariant("pricing_cta_copy", `u_${i}`);
      expect(valid.has(v)).toBe(true);
    }
  });

  it("distributes roughly evenly across 50/50 variants", () => {
    const counts: Record<string, number> = { control: 0, concrete: 0 };
    const N = 2000;
    for (let i = 0; i < N; i++) {
      const v = getVariant("pricing_cta_copy", `user_${i}_${Math.random()}`);
      counts[v] = (counts[v] ?? 0) + 1;
    }
    // Tolerate ±10% drift; 50/50 should land well within that with N=2000.
    expect(counts.control).toBeGreaterThan(N * 0.4);
    expect(counts.control).toBeLessThan(N * 0.6);
  });
});
