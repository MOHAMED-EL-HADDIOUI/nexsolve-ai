type LogLevel = "debug" | "info" | "warn" | "error";

interface LogContext {
  requestId?: string;
  userId?: string;
  route?: string;
  durationMs?: number;
  [key: string]: unknown;
}

// Redacted fields — never log these
const REDACTED = new Set([
  "password",
  "token",
  "apiKey",
  "secret",
  "authorization",
  "customApiKey",
]);

function redact(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (REDACTED.has(k)) {
      out[k] = "[REDACTED]";
    } else if (v && typeof v === "object" && !Array.isArray(v)) {
      out[k] = redact(v as Record<string, unknown>);
    } else {
      out[k] = v;
    }
  }
  return out;
}

function log(level: LogLevel, message: string, context?: LogContext) {
  const entry = {
    level,
    message,
    timestamp: new Date().toISOString(),
    ...redact((context ?? {}) as Record<string, unknown>),
  };

  if (level === "error") {
    console.error(JSON.stringify(entry));
  } else if (level === "warn") {
    console.warn(JSON.stringify(entry));
  } else {
    console.log(JSON.stringify(entry));
  }
}

export const logger = {
  debug: (msg: string, ctx?: LogContext) => log("debug", msg, ctx),
  info: (msg: string, ctx?: LogContext) => log("info", msg, ctx),
  warn: (msg: string, ctx?: LogContext) => log("warn", msg, ctx),
  error: (msg: string, ctx?: LogContext) => log("error", msg, ctx),
};

export function withTiming<T>(
  label: string,
  fn: () => Promise<T>,
  context?: LogContext
): Promise<T> {
  const start = Date.now();
  return fn().then(
    (result) => {
      const durationMs = Date.now() - start;
      if (durationMs > 500) {
        logger.warn(`Slow operation: ${label}`, { ...context, durationMs });
      } else {
        logger.debug(label, { ...context, durationMs });
      }
      return result;
    },
    (err) => {
      logger.error(`Error in ${label}`, {
        ...context,
        durationMs: Date.now() - start,
        error: String(err),
      });
      throw err;
    }
  );
}
