import { describe, it, expect, beforeEach, vi } from "vitest";
import { checkRateLimit } from "../../lib/rate-limit";

describe("checkRateLimit", () => {
  it("allows requests within FREE limit", () => {
    const key = `test-free-${Date.now()}`;
    for (let i = 0; i < 5; i++) {
      const result = checkRateLimit(key, "FREE");
      expect(result.allowed).toBe(true);
    }
  });

  it("blocks FREE requests beyond daily limit", () => {
    const key = `test-free-block-${Date.now()}`;
    for (let i = 0; i < 5; i++) checkRateLimit(key, "FREE"); // exhaust
    const result = checkRateLimit(key, "FREE");
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
  });

  it("returns correct limit for PRO tier", () => {
    const key = `test-pro-${Date.now()}`;
    const result = checkRateLimit(key, "PRO");
    expect(result.limit).toBe(50);
    expect(result.allowed).toBe(true);
  });

  it("ENTERPRISE tier is never blocked", () => {
    const key = `test-enterprise-${Date.now()}`;
    for (let i = 0; i < 100; i++) {
      const result = checkRateLimit(key, "ENTERPRISE");
      expect(result.allowed).toBe(true);
    }
  });

  it("different keys are isolated", () => {
    const key1 = `test-iso-1-${Date.now()}`;
    const key2 = `test-iso-2-${Date.now()}`;
    for (let i = 0; i < 5; i++) checkRateLimit(key1, "FREE");
    // key1 exhausted, key2 should still work
    const result = checkRateLimit(key2, "FREE");
    expect(result.allowed).toBe(true);
  });
});
