import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { pushToUser } from "@/lib/web-push";

// Two auth modes:
//   1. Server-to-server: Authorization: Bearer ${CRON_SECRET} — used by
//      internal triggers (mentions, team invites, solution-ready) that
//      need to push to an arbitrary user.
//   2. Self-push only: an authenticated user can only push to themselves
//      (useful for testing the subscription on the client).
const schema = z.object({
  userId: z.string().min(1),
  title: z.string().min(1).max(120),
  body: z.string().min(1).max(500),
  url: z.string().url().optional(),
  tag: z.string().max(64).optional(),
});

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const auth = req.headers.get("authorization") ?? "";
  const isInternal =
    process.env.CRON_SECRET && auth === `Bearer ${process.env.CRON_SECRET}`;

  if (!isInternal) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.user.id !== parsed.data.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  } else {
    // Validate the target user exists when called server-to-server.
    const user = await prisma.user.findUnique({
      where: { id: parsed.data.userId },
      select: { id: true },
    });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const result = await pushToUser(parsed.data.userId, {
    title: parsed.data.title,
    body: parsed.data.body,
    url: parsed.data.url,
    tag: parsed.data.tag,
  });

  return NextResponse.json(result);
}
