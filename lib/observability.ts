// Thin wrapper over Sentry. Always safe to call even when Sentry isn't
// installed or configured — every call is no-op without the SDK.

// Minimal shape of the bits of @sentry/nextjs we use. Avoids requiring the
// package's types at compile time when it's not installed.
interface SentryLike {
  captureException: (err: unknown, ctx?: unknown) => void;
  setUser: (user: { id: string; username?: string }) => void;
  addBreadcrumb: (b: { message: string; data?: unknown; level?: string }) => void;
}

let _client: SentryLike | null | undefined;

async function getSentry(): Promise<SentryLike | null> {
  if (_client !== undefined) return _client;
  if (!process.env.SENTRY_DSN && !process.env.NEXT_PUBLIC_SENTRY_DSN) {
    _client = null;
    return null;
  }
  try {
    // @ts-expect-error optional dependency (install `@sentry/nextjs` to enable)
    _client = (await import("@sentry/nextjs")) as SentryLike;
    return _client;
  } catch {
    _client = null;
    return null;
  }
}

export async function captureException(err: unknown, ctx?: Record<string, unknown>): Promise<void> {
  const sentry = await getSentry();
  if (!sentry) return;
  try {
    sentry.captureException(err, ctx ? { extra: ctx } : undefined);
  } catch {
    // Never break the caller because of telemetry.
  }
}

export async function setUserContext(user: {
  id: string;
  email?: string | null;
  name?: string | null;
}): Promise<void> {
  const sentry = await getSentry();
  if (!sentry) return;
  try {
    // Email is intentionally omitted — PII.
    sentry.setUser({ id: user.id, username: user.name ?? undefined });
  } catch {}
}

export async function addBreadcrumb(
  message: string,
  data?: Record<string, unknown>
): Promise<void> {
  const sentry = await getSentry();
  if (!sentry) return;
  try {
    sentry.addBreadcrumb({ message, data, level: "info" });
  } catch {}
}
