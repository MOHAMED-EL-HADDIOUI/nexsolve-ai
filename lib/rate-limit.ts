/**
 * Rate limiter with pluggable backend.
 *
 * In production (NODE_ENV === "production"), prefers Upstash Redis when
 * UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are set. Falls back to
 * the in-memory store with a warning — the in-memory store does NOT work
 * correctly across multiple server instances (Vercel, Docker swarm, etc.).
 *
 * In development, always uses the in-memory store (fast, no dependencies).
 */

import type { RateLimitConfig, RateLimitResult } from "./rate-limit-types";
import { TIER_LIMITS } from "./rate-limit-types";
import { createMemoryBackend } from "./rate-limit-memory";

export { TIER_LIMITS };
export type { RateLimitConfig, RateLimitResult };

interface RateLimitBackend {
  check(key: string, config: RateLimitConfig): RateLimitResult | Promise<RateLimitResult>;
}

let _backend: RateLimitBackend | null = null;
let _backendInit = false;

async function getBackend(): Promise<RateLimitBackend> {
  if (_backendInit) return _backend ?? createMemoryBackend();
  _backendInit = true;

  if (process.env.NODE_ENV === "production") {
    const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
    const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;
    if (upstashUrl && upstashToken) {
      try {
        const backend = await createUpstashBackend(upstashUrl, upstashToken);
        _backend = backend;
        return backend;
      } catch (e) {
        console.warn(
          "[rate-limit] Failed to initialize Upstash. Falling back to in-memory store (NOT production-safe).",
          e
        );
      }
    } else {
      console.warn(
        "[rate-limit] Running in production with in-memory rate limiter. " +
        "This is NOT safe across multiple server instances. " +
        "Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN env vars to use Upstash Redis."
      );
    }
  }

  _backend = createMemoryBackend();
  return _backend;
}

async function createUpstashBackend(_url: string, _token: string): Promise<RateLimitBackend> {
  // @ts-expect-error optional dependency (install @upstash/ratelimit to enable)
  const { Ratelimit } = await import("@upstash/ratelimit");
  interface RatelimitInstance {
    limit: (key: string) => Promise<{ success: boolean; remaining: number; reset: number }>;
  }

  const ratelimits = new Map<string, RatelimitInstance>();

  return {
    async check(key: string, config: RateLimitConfig): Promise<RateLimitResult> {
      const windowKey = `${config.requests}/${config.windowMs}`;
      let rl = ratelimits.get(windowKey);
      if (!rl) {
        rl = Ratelimit.slidingWindow(config.requests, `${config.windowMs}ms`) as unknown as RatelimitInstance;
        ratelimits.set(windowKey, rl);
      }

      const result = await rl.limit(key);

      return {
        allowed: result.success,
        limit: config.requests === Infinity ? 999_999 : config.requests,
        remaining: result.remaining,
        resetAt: new Date(Date.now() + (result.reset ? result.reset * 1000 : config.windowMs)),
      };
    },
  };
}

export async function checkRateLimit(key: string, tier: string): Promise<RateLimitResult> {
  const backend = await getBackend();
  const config = TIER_LIMITS[tier] ?? TIER_LIMITS.FREE;
  return await backend.check(key, config);
}
