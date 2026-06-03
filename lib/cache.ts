interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

class MemoryCache {
  private store = new Map<string, CacheEntry<unknown>>();
  private cleanupTimer: NodeJS.Timeout | null = null;

  constructor() {
    // Cleanup every 5 minutes
    this.cleanupTimer = setInterval(() => this.cleanup(), 5 * 60_000);
    if (this.cleanupTimer?.unref) this.cleanupTimer.unref();
  }

  get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value as T;
  }

  set<T>(key: string, value: T, ttlSeconds: number): void {
    this.store.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  }

  delete(key: string): void {
    this.store.delete(key);
  }

  invalidatePrefix(prefix: string): void {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) this.store.delete(key);
    }
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.expiresAt) this.store.delete(key);
    }
  }
}

// Singleton — survives hot-reloads in development via module cache
declare global {
  // eslint-disable-next-line no-var
  var __memoryCache: MemoryCache | undefined;
}

export const cache: MemoryCache = globalThis.__memoryCache ?? new MemoryCache();
if (process.env.NODE_ENV !== "production") globalThis.__memoryCache = cache;

// TTL constants (seconds)
export const TTL = {
  SHORT: 60,       // 1 min — rate-limit counters, presence
  MEDIUM: 300,     // 5 min — user subscriptions, team membership
  LONG: 1800,      // 30 min — problem trees, templates
  DAY: 86_400,     // 24 h — static lookups
} as const;
