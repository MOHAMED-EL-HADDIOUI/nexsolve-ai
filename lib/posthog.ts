// PostHog server-side event tracking
// Install: npm install posthog-node
// Set POSTHOG_API_KEY and POSTHOG_HOST in .env

let _client: any = null;

async function getClient() {
  if (!process.env.POSTHOG_API_KEY) return null;
  if (_client) return _client;

  try {
    // @ts-expect-error optional dependency (install `posthog-node` to enable)
    const { PostHog } = await import("posthog-node");
    _client = new PostHog(process.env.POSTHOG_API_KEY, {
      host: process.env.POSTHOG_HOST ?? "https://app.posthog.com",
      flushAt: 20,
      flushInterval: 10_000,
    });
    return _client;
  } catch {
    return null;
  }
}

export async function captureEvent(
  distinctId: string,
  event: string,
  properties?: Record<string, unknown>
) {
  try {
    const client = await getClient();
    client?.capture({ distinctId, event, properties });
  } catch {
    // Never crash on analytics failure
  }
}
