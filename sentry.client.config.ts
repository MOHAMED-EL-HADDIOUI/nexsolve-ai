// Sentry browser SDK init. Only runs when SENTRY_DSN is provided.
// Loaded by Next.js automatically via the file-name convention.

if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
  (async () => {
    try {
      // @ts-expect-error optional dependency (install `@sentry/nextjs` to enable)
      const Sentry = await import("@sentry/nextjs");
      Sentry.init({
        dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
        tracesSampleRate: 0.1,
        replaysSessionSampleRate: 0.0,
        replaysOnErrorSampleRate: 1.0,
        beforeSend(event: { request?: { cookies?: Record<string, string> }; user?: { email?: string } }) {
          // Strip emails and tokens from any captured request data.
          if (event.request?.cookies) delete event.request.cookies;
          if (event.user?.email) delete event.user.email;
          return event;
        },
      });
    } catch {
      // SDK not installed — silently skip.
    }
  })();
}
