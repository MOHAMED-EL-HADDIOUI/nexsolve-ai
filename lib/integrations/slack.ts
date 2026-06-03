import { prisma } from "@/lib/prisma";
import { decrypt } from "@/lib/encryption";

export interface SlackMessage {
  text: string;
  blocks?: SlackBlock[];
}

export interface SlackBlock {
  type: string;
  [key: string]: unknown;
}

export async function sendSlackMessage(userId: string, message: SlackMessage): Promise<boolean> {
  const integration = await prisma.integration.findFirst({
    where: { userId, provider: "SLACK", active: true },
  });
  if (!integration) return false;

  let accessToken: string;
  try {
    accessToken = decrypt(integration.accessToken);
  } catch {
    return false;
  }

  const meta = integration.metadata as Record<string, unknown>;
  const channel = (meta.defaultChannel as string) ?? "#general";

  const res = await fetch("https://slack.com/api/chat.postMessage", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ channel, ...message }),
  });

  const data = await res.json();
  return data.ok === true;
}

export function buildProblemSolvedBlock(
  problemTitle: string,
  nodeTitle: string,
  problemUrl: string
): SlackMessage {
  return {
    text: `✅ Node "${nodeTitle}" completed in "${problemTitle}"`,
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*NexSolve AI Update*\n✅ Node *${nodeTitle}* has been marked as completed.`,
        },
      },
      {
        type: "context",
        elements: [
          { type: "mrkdwn", text: `Problem: <${problemUrl}|${problemTitle}>` },
        ],
      },
      {
        type: "actions",
        elements: [
          {
            type: "button",
            text: { type: "plain_text", text: "View Problem" },
            url: problemUrl,
          },
        ],
      },
    ],
  };
}
