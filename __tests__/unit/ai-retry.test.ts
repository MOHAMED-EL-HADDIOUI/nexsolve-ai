import { describe, it, expect, vi } from "vitest";
import { withRetry, isRetryableError, getFallbackProvider } from "@/lib/ai-retry";

const FAST_RETRY = { maxAttempts: 3, baseDelayMs: 10, backoffFactor: 2 };

describe("withRetry", () => {
  it("returns the result on first success", async () => {
    const fn = vi.fn().mockResolvedValue("ok");
    const result = await withRetry(fn, FAST_RETRY);
    expect(result).toBe("ok");
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("retries on retryable errors and eventually succeeds", async () => {
    const fn = vi
      .fn()
      .mockRejectedValueOnce(new Error("503 service unavailable"))
      .mockResolvedValue("recovered");

    const result = await withRetry(fn, FAST_RETRY);
    expect(result).toBe("recovered");
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("throws immediately on non-retryable errors (no retry)", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("validation failed"));

    await expect(withRetry(fn, FAST_RETRY)).rejects.toThrow("validation failed");
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("throws after exhausting max attempts", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("429 rate limit"));

    await expect(withRetry(fn, FAST_RETRY)).rejects.toThrow("429 rate limit");
    expect(fn).toHaveBeenCalledTimes(3);
  });
});

describe("isRetryableError", () => {
  it.each([429, 500, 502, 503, 504])(
    "returns true for Error with status code %i in the message",
    (code) => {
      expect(isRetryableError(new Error(`HTTP ${code} error`))).toBe(true);
    },
  );

  it.each([429, 500, 502, 503, 504, 529])(
    "returns true for error objects with status property %i",
    (status) => {
      const error = Object.assign(new Error("api error"), { status });
      expect(isRetryableError(error)).toBe(true);
    },
  );

  it.each(["timeout", "network", "rate limit", "econnreset", "fetch failed"])(
    "returns true for message containing '%s'",
    (keyword) => {
      expect(isRetryableError(new Error(`Connection ${keyword} occurred`))).toBe(true);
    },
  );

  it("returns false for validation errors", () => {
    expect(isRetryableError(new Error("validation failed: missing field"))).toBe(false);
  });

  it("returns false for auth errors", () => {
    expect(isRetryableError(new Error("authentication failed"))).toBe(false);
  });

  it("returns false for non-Error values without status", () => {
    expect(isRetryableError("some string")).toBe(false);
    expect(isRetryableError(null)).toBe(false);
    expect(isRetryableError(undefined)).toBe(false);
  });
});

describe("getFallbackProvider", () => {
  it("returns google for anthropic", () => {
    expect(getFallbackProvider("anthropic")).toBe("google");
  });

  it("returns anthropic for openai", () => {
    expect(getFallbackProvider("openai")).toBe("anthropic");
  });

  it("returns openai for google", () => {
    expect(getFallbackProvider("google")).toBe("openai");
  });

  it("returns openai for openai-compatible", () => {
    expect(getFallbackProvider("openai-compatible")).toBe("openai");
  });

  it("returns undefined for unknown providers", () => {
    expect(getFallbackProvider("unknown-provider")).toBeUndefined();
    expect(getFallbackProvider("")).toBeUndefined();
  });
});
