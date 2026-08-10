// Server-side Pusher client
// Install: npm install pusher pusher-js
// Requires env vars: PUSHER_APP_ID, PUSHER_KEY, PUSHER_SECRET, PUSHER_CLUSTER

interface PusherServer {
  trigger: (channel: string, event: string, data: Record<string, unknown>) => Promise<void>;
}

let _pusher: PusherServer | null = null;

async function getPusherServer(): Promise<PusherServer | null> {
  if (!process.env.PUSHER_APP_ID) return null;
  if (_pusher) return _pusher;

  try {
    // @ts-expect-error optional dependency (install `pusher` to enable)
    const Pusher = (await import("pusher")).default;
    _pusher = new Pusher({
      appId: process.env.PUSHER_APP_ID!,
      key: process.env.PUSHER_KEY!,
      secret: process.env.PUSHER_SECRET!,
      cluster: process.env.PUSHER_CLUSTER ?? "mt1",
      useTLS: true,
    }) as unknown as PusherServer;
    return _pusher;
  } catch {
    return null;
  }
}

export type PusherEvent =
  | "node:updated"
  | "node:created"
  | "node:deleted"
  | "node:status_changed"
  | "comment:new"
  | "solution:ready"
  | "user:joined"
  | "user:left";

export async function triggerProblemEvent(
  problemId: string,
  event: PusherEvent,
  data: Record<string, unknown>
) {
  const pusher = await getPusherServer();
  if (!pusher) return; // Pusher not configured — fail silently

  const channel = `presence-problem-${problemId}`;
  try {
    await pusher.trigger(channel, event, data);
  } catch (err) {
    console.error("Pusher trigger failed:", err);
  }
}
