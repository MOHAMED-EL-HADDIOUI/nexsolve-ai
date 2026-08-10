import { logger } from "@/lib/logger";

// ---------------------------------------------------------------------------
// AI provider monitoring — latency, errors, cost per provider.
// Tracks key metrics and logs them for observability.
// ---------------------------------------------------------------------------

export interface AIMonitoringEntry {
  provider: string;
  model: string;
  operation: string;
  durationMs: number;
  inputTokens: number;
  outputTokens: number;
  success: boolean;
  error?: string;
}

const SLOW_THRESHOLD_MS = 10_000; // 10s = slow
const MAX_TOKENS_PER_SECOND = 500; // baseline for throughput alert

export function logAiMonitoring(entry: AIMonitoringEntry): void {
  const { provider, model, operation, durationMs, inputTokens, outputTokens, success } = entry;

  if (!success) {
    logger.error("AI provider error", {
      provider,
      model,
      operation,
      durationMs,
      error: entry.error,
    });
    return;
  }

  // Slow operation alert
  if (durationMs > SLOW_THRESHOLD_MS) {
    logger.warn("AI provider slow response", {
      provider,
      model,
      operation,
      durationMs,
      inputTokens,
      outputTokens,
    });
  }

  // Low throughput alert (streaming especially)
  const totalTokens = inputTokens + outputTokens;
  const tokensPerSecond = durationMs > 0 ? (totalTokens / durationMs) * 1000 : 0;
  if (tokensPerSecond < MAX_TOKENS_PER_SECOND && totalTokens > 100) {
    logger.warn("AI provider low throughput", {
      provider,
      model,
      operation,
      tokensPerSecond: Math.round(tokensPerSecond),
      durationMs,
      totalTokens,
    });
  }

  // Routine performance log
  logger.info("AI provider call", {
    provider,
    model,
    operation,
    durationMs,
    inputTokens,
    outputTokens,
    tokensPerSecond: Math.round(tokensPerSecond),
  });
}

// Wraps an AI provider call with monitoring. Use around sendMessageForProvider.
export async function monitorAiCall(
  provider: string,
  model: string,
  operation: string,
  fn: () => Promise<{
    content: string;
    inputTokens: number;
    outputTokens: number;
  }>
): Promise<{
  content: string;
  inputTokens: number;
  outputTokens: number;
}> {
  const start = Date.now();
  try {
    const result = await fn();
    const durationMs = Date.now() - start;
    logAiMonitoring({
      provider,
      model,
      operation,
      durationMs,
      inputTokens: result.inputTokens,
      outputTokens: result.outputTokens,
      success: true,
    });
    return result;
  } catch (error) {
    const durationMs = Date.now() - start;
    logAiMonitoring({
      provider,
      model,
      operation,
      durationMs,
      inputTokens: 0,
      outputTokens: 0,
      success: false,
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}
