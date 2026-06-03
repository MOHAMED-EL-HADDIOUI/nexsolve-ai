"use client";

// Client-side Pusher singleton
let _pusher: any = null;

export async function getPusherClient() {
  if (typeof window === "undefined") return null;
  if (!process.env.NEXT_PUBLIC_PUSHER_KEY) return null;
  if (_pusher) return _pusher;

  try {
    // @ts-expect-error optional dependency (install `pusher-js` to enable)
    const Pusher = (await import("pusher-js")).default;
    _pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER ?? "mt1",
      authEndpoint: "/api/pusher/auth",
    });
    return _pusher;
  } catch {
    return null;
  }
}
