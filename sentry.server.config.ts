// Sentry server-side SDK init. Only runs when SENTRY_DSN is provided.

if (process.env.SENTRY_DSN) {
  (async () => {
    try {
      // @ts-expect-error optional dependency (install `@sentry/nextjs` to enable)
      const Sentry = await import("@sentry/nextjs");
      Sentry.init({
        dsn: process.env.SENTRY_DSN,
        tracesSampleRate: 0.05,
        beforeSend(event: { request?: { headers?: Record<string, string> }; user?: { email?: string } }) {
          // Redact common PII fields from request data.
          if (event.request?.headers) {
            const h = event.request.headers;
            delete h.authorization;
            delete h.cookie;
          }
          if (event.user?.email) delete event.user.email;
          return event;
        },
      });
    } catch {
      // SDK not installed — silently skip.
    }
  })();
}
