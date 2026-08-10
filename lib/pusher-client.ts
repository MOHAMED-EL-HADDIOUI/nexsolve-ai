"use client";

export interface PusherChannel {
  bind(event: string, callback: (data: unknown) => void): void;
  unbind(event: string): void;
  unsubscribe(): void;
}

export interface PusherClient {
  subscribe(channel: string): PusherChannel;
}

let _pusher: PusherClient | null = null;

export async function getPusherClient(): Promise<PusherClient | null> {
  if (typeof window === "undefined") return null;
  if (!process.env.NEXT_PUBLIC_PUSHER_KEY) return null;
  if (_pusher) return _pusher;

  try {
    // @ts-expect-error optional dependency (install `pusher-js` to enable)
    const Pusher = (await import("pusher-js")).default;
    _pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER ?? "mt1",
      authEndpoint: "/api/pusher/auth",
    }) as unknown as PusherClient;
    return _pusher;
  } catch {
    return null;
  }
}
