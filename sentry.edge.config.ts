// Sentry init for Edge Runtime (middleware, edge routes).

if (process.env.SENTRY_DSN) {
  (async () => {
    try {
      // @ts-expect-error optional dependency (install `@sentry/nextjs` to enable)
      const Sentry = await import("@sentry/nextjs");
      Sentry.init({
        dsn: process.env.SENTRY_DSN,
        tracesSampleRate: 0.05,
      });
    } catch {
      // SDK not installed — silently skip.
    }
  })();
}
