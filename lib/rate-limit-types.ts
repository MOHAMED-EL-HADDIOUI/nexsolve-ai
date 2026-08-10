export interface RateLimitConfig {
  requests: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: Date;
}

export const TIER_LIMITS: Record<string, RateLimitConfig> = {
  FREE:       { requests: 5,         windowMs: 86_400_000 }, // 5/day
  PRO:        { requests: 50,        windowMs: 86_400_000 }, // 50/day
  ENTERPRISE: { requests: Infinity,  windowMs: 86_400_000 },
};
