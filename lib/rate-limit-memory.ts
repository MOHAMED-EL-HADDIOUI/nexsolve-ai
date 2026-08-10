// In-process sliding window rate limiter (single-instance only).
// Replaced by Upstash Redis in production when configured.

import type { RateLimitConfig, RateLimitResult } from "./rate-limit-types";

interface RateLimitBackend {
  check(key: string, config: RateLimitConfig): RateLimitResult;
}

interface Window {
  count: number;
  resetAt: number;
}

const store = new Map<string, Window>();

// Cleanup expired windows periodically to avoid memory leaks
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [k, w] of store.entries()) {
      if (now > w.resetAt) store.delete(k);
    }
  }, 60_000);
}

export function createMemoryBackend(): RateLimitBackend {
  return {
    check(key: string, config: RateLimitConfig): RateLimitResult {
      const now = Date.now();
      let window = store.get(key);
      if (!window || now > window.resetAt) {
        window = { count: 0, resetAt: now + config.windowMs };
        store.set(key, window);
      }

      const remaining = Math.max(0, config.requests - window.count);
      const allowed = window.count < config.requests;

      if (allowed) window.count++;

      return {
        allowed,
        limit: config.requests === Infinity ? 999_999 : config.requests,
        remaining: allowed ? remaining - 1 : 0,
        resetAt: new Date(window.resetAt),
      };
    },
  };
}
