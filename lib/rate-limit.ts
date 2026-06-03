// In-process sliding window rate limiter (no Redis required for dev)
// Replace with @upstash/ratelimit for production multi-instance deployments

interface Window {
  count: number;
  resetAt: number;
}

const store = new Map<string, Window>();

export interface RateLimitConfig {
  requests: number;
  windowMs: number;
}

const TIER_LIMITS: Record<string, RateLimitConfig> = {
  FREE:       { requests: 5,         windowMs: 86_400_000 }, // 5/day
  PRO:        { requests: 50,        windowMs: 86_400_000 }, // 50/day
  ENTERPRISE: { requests: Infinity,  windowMs: 86_400_000 },
};

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: Date;
}

export function checkRateLimit(key: string, tier: string): RateLimitResult {
  const config = TIER_LIMITS[tier] ?? TIER_LIMITS.FREE;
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
}

// Cleanup expired windows periodically to avoid memory leaks
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [k, w] of store.entries()) {
      if (now > w.resetAt) store.delete(k);
    }
  }, 60_000);
}
