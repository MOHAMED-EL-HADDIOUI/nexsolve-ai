import { NextResponse } from "next/server";
import { logger } from "@/lib/logger";

// Known-safe error messages that don't leak internals
const PUBLIC_ERRORS: Record<number, string> = {
  400: "Invalid request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not found",
  429: "Too many requests",
  500: "An unexpected error occurred",
};

export interface ApiErrorResponse {
  error: string;
  details?: Record<string, unknown>;
}

export function apiError(
  status: number,
  message?: string,
  _context?: Record<string, unknown>
): NextResponse<ApiErrorResponse> {
  const safeMessage = message ?? PUBLIC_ERRORS[status] ?? "An unexpected error occurred";
  return NextResponse.json({ error: safeMessage }, { status });
}

export function handleApiError(
  error: unknown,
  route: string,
  context?: Record<string, unknown>
): NextResponse<ApiErrorResponse> {
  if (error instanceof Error) {
    logger.error(`API error in ${route}`, {
      error: error.message,
      route,
      ...context,
    });

    // Don't leak internal error messages to clients
    if (error.message === "FORBIDDEN") {
      return apiError(403, "You do not have permission to perform this action");
    }
    if (error.message.includes("No valid JSON found")) {
      return apiError(500, "AI response could not be parsed");
    }
    if (
      error.message.includes("Failed to get response from AI") ||
      error.message.includes("AI provider")
    ) {
      return apiError(502, "AI service temporarily unavailable");
    }
    if (error.message.includes("URL must") || error.message.includes("not allowed")) {
      return apiError(400, "Invalid URL configuration");
    }
  }

  logger.error(`Unhandled error in ${route}`, { error: String(error), ...context });
  return apiError(500);
}
