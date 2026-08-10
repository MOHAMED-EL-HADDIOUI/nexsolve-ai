import { describe, it, expect } from "vitest";
import { checkRateLimit } from "../../lib/rate-limit";

describe("checkRateLimit", () => {
  it("allows requests within FREE limit", async () => {
    const key = `test-free-${Date.now()}`;
    for (let i = 0; i < 5; i++) {
      const result = await checkRateLimit(key, "FREE");
      expect(result.allowed).toBe(true);
    }
  });

  it("blocks FREE requests beyond daily limit", async () => {
    const key = `test-free-block-${Date.now()}`;
    for (let i = 0; i < 5; i++) await checkRateLimit(key, "FREE"); // exhaust
    const result = await checkRateLimit(key, "FREE");
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
  });

  it("returns correct limit for PRO tier", async () => {
    const key = `test-pro-${Date.now()}`;
    const result = await checkRateLimit(key, "PRO");
    expect(result.limit).toBe(50);
    expect(result.allowed).toBe(true);
  });

  it("ENTERPRISE tier is never blocked", async () => {
    const key = `test-enterprise-${Date.now()}`;
    for (let i = 0; i < 100; i++) {
      const result = await checkRateLimit(key, "ENTERPRISE");
      expect(result.allowed).toBe(true);
    }
  });

  it("different keys are isolated", async () => {
    const key1 = `test-iso-1-${Date.now()}`;
    const key2 = `test-iso-2-${Date.now()}`;
    for (let i = 0; i < 5; i++) await checkRateLimit(key1, "FREE");
    // key1 exhausted, key2 should still work
    const result = await checkRateLimit(key2, "FREE");
    expect(result.allowed).toBe(true);
  });
});
