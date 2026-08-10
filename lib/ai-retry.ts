/**
 * Exponential-backoff retry utility for AI provider calls.
 *
 * Detects retryable errors (rate-limits, server errors, timeouts, network
 * failures) and retries with jitter.  On final exhaustion the caller can
 * optionally trigger a fallback provider via `onExhausted`.
 */

export interface RetryOptions {
  /** Maximum number of attempts (including the first). Default 3. */
  maxAttempts?: number;
  /** Base delay in milliseconds before the first retry. Default 1000. */
  baseDelayMs?: number;
  /** Multiplier applied after each retry. Default 2. */
  backoffFactor?: number;
  /** Absolute ceiling for delay in milliseconds. Default 30 000. */
  maxDelayMs?: number;
  /** Optional label for log messages. */
  label?: string;
}

const DEFAULT_OPTIONS: Required<Omit<RetryOptions, "label">> = {
  maxAttempts: 3,
  baseDelayMs: 1_000,
  backoffFactor: 2,
  maxDelayMs: 30_000,
};

/** Returns `true` when the error is transient and worth retrying. */
export function isRetryableError(error: unknown): boolean {
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();

    // Rate-limit / overloaded
    if (msg.includes("rate") || msg.includes("429") || msg.includes("overloaded")) return true;

    // Server errors
    if (msg.includes("500") || msg.includes("502") || msg.includes("503") || msg.includes("504"))
      return true;

    // Network / timeout
    if (
      msg.includes("timeout") ||
      msg.includes("econnreset") ||
      msg.includes("econnrefused") ||
      msg.includes("fetch failed") ||
      msg.includes("network")
    )
      return true;
  }

  // Anthropic & OpenAI SDKs attach a `status` property on their error classes.
  const status = (error as Record<string, unknown>)?.status;
  if (typeof status === "number") {
    if (status === 429 || status === 529 || (status >= 500 && status < 600)) return true;
  }

  return false;
}

/** Pause execution for `ms` milliseconds. */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Add ±25 % jitter to a delay value to prevent thundering-herd retries. */
function jitter(delay: number): number {
  const factor = 0.75 + Math.random() * 0.5; // 0.75 – 1.25
  return Math.round(delay * factor);
}

/**
 * Execute `fn` with automatic retry on transient failures.
 *
 * ```ts
 * const result = await withRetry(() => callAI(prompt), { maxAttempts: 3 });
 * ```
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options?: RetryOptions,
): Promise<T> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  let lastError: unknown;

  for (let attempt = 1; attempt <= opts.maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      const retriable = isRetryableError(error);
      const isLastAttempt = attempt === opts.maxAttempts;

      if (!retriable || isLastAttempt) {
        // Non-retryable or out of attempts → propagate immediately.
        break;
      }

      const delay = jitter(
        Math.min(opts.baseDelayMs * opts.backoffFactor ** (attempt - 1), opts.maxDelayMs),
      );

      console.warn(
        "[ai-retry] attempt %d/%d failed - retrying in %dms (label: %s)",
        attempt,
        opts.maxAttempts,
        delay,
        opts.label ?? "none",
        error instanceof Error ? error.message : error,
      );

      await sleep(delay);
    }
  }

  throw lastError;
}

// ---------------------------------------------------------------------------
// Provider-level fallback mapping
// ---------------------------------------------------------------------------

const FALLBACK_MAP: Record<string, string> = {
  anthropic: "google",
  openai: "anthropic",
  google: "openai",
  "openai-compatible": "openai",
};

/**
 * Given a primary provider name, return the preferred fallback provider.
 * Returns `undefined` when no fallback is configured.
 */
export function getFallbackProvider(primary: string): string | undefined {
  return FALLBACK_MAP[primary];
}
