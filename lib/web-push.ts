// Thin wrapper around `web-push`. All functions are safe to call without
// the SDK or VAPID keys present — they no-op when push isn't configured.
//
// Required env when enabling:
//   VAPID_PUBLIC_KEY  (also expose as NEXT_PUBLIC_VAPID_PUBLIC_KEY)
//   VAPID_PRIVATE_KEY
//   VAPID_SUBJECT     ("mailto:you@example.com" or your https origin)

import { prisma } from "@/lib/prisma";

export interface PushPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
}

interface WebPushModule {
  setVapidDetails: (subject: string, publicKey: string, privateKey: string) => void;
  sendNotification: (
    subscription: { endpoint: string; keys: { p256dh: string; auth: string } },
    payload?: string
  ) => Promise<unknown>;
}

let _client: WebPushModule | null | undefined;

async function getClient(): Promise<WebPushModule | null> {
  if (_client !== undefined) return _client;

  const subject = process.env.VAPID_SUBJECT;
  const pub = process.env.VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!subject || !pub || !priv) {
    _client = null;
    return null;
  }

  try {
    // @ts-expect-error optional dependency (install `web-push` to enable)
    const mod = (await import("web-push")) as { default: WebPushModule } | WebPushModule;
    const wp = "default" in mod ? mod.default : mod;
    wp.setVapidDetails(subject, pub, priv);
    _client = wp;
    return wp;
  } catch {
    _client = null;
    return null;
  }
}

// Send a push to every subscription belonging to userId.
// Dead subscriptions (410 Gone / 404 Not Found) are pruned.
export async function pushToUser(userId: string, payload: PushPayload): Promise<{
  delivered: number;
  pruned: number;
}> {
  const client = await getClient();
  if (!client) return { delivered: 0, pruned: 0 };

  const subs = await prisma.pushSubscription.findMany({ where: { userId } });
  if (subs.length === 0) return { delivered: 0, pruned: 0 };

  const body = JSON.stringify(payload);
  let delivered = 0;
  const toPrune: string[] = [];

  await Promise.allSettled(
    subs.map(async (s) => {
      const keys = s.keys as { p256dh: string; auth: string };
      try {
        await client.sendNotification(
          { endpoint: s.endpoint, keys },
          body
        );
        delivered++;
      } catch (err) {
        // 404/410 → subscription is dead; drop it so we don't keep retrying.
        const status = (err as { statusCode?: number })?.statusCode;
        if (status === 404 || status === 410) toPrune.push(s.id);
      }
    })
  );

  if (toPrune.length > 0) {
    await prisma.pushSubscription.deleteMany({ where: { id: { in: toPrune } } });
  }

  return { delivered, pruned: toPrune.length };
}
