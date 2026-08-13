// PostHog server-side event tracking
// Install: npm install posthog-node
// Set POSTHOG_API_KEY and POSTHOG_HOST in .env

interface PostHogClient {
  capture: (event: {
    distinctId: string;
    event: string;
    properties?: Record<string, unknown>;
  }) => void;
}

let _client: PostHogClient | null = null;

async function getClient() {
  if (!process.env.POSTHOG_API_KEY) return null;
  if (_client) return _client;

  try {
    const { PostHog } = await import("posthog-node");
    _client = new PostHog(process.env.POSTHOG_API_KEY, {
      host: process.env.POSTHOG_HOST ?? "https://app.posthog.com",
      flushAt: 20,
      flushInterval: 10_000,
    }) as unknown as PostHogClient;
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
