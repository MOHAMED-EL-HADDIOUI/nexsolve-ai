import { createHmac } from "crypto";
import { prisma } from "@/lib/prisma";
import { validateSafeOutboundUrl } from "@/lib/url-security";

export type WebhookEvent =
  | "problem.created"
  | "problem.solved"
  | "solution.generated"
  | "node.completed"
  | "node.status_changed"
  | "comment.added";

export interface WebhookPayload {
  event: WebhookEvent;
  timestamp: string;
  data: Record<string, unknown>;
}

function signPayload(secret: string, body: string): string {
  return createHmac("sha256", secret).update(body).digest("hex");
}

async function deliverWebhook(url: string, secret: string, payload: WebhookPayload): Promise<void> {
  let safeUrl: string;
  try {
    const allowLocalhost = process.env.NODE_ENV !== "production";
    safeUrl = validateSafeOutboundUrl(url, { allowLocalhost });
  } catch (error) {
    console.error(`Blocked unsafe webhook delivery to URL ${url}:`, error);
    return; // Skip unsafe URL
  }

  const body = JSON.stringify(payload);
  const signature = signPayload(secret, body);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    await fetch(safeUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-NexSolve-Signature": `sha256=${signature}`,
        "X-NexSolve-Event": payload.event,
      },
      body,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

export async function fireWebhooks(
  userId: string,
  event: WebhookEvent,
  data: Record<string, unknown>
): Promise<void> {
  const webhooks = await prisma.webhook.findMany({
    where: {
      userId,
      active: true,
      events: { has: event },
    },
  });

  if (webhooks.length === 0) return;

  const payload: WebhookPayload = {
    event,
    timestamp: new Date().toISOString(),
    data,
  };

  await Promise.allSettled(
    webhooks.map((wh) => deliverWebhook(wh.url, wh.secret, payload))
  );
}
