import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "crypto";
import { z } from "zod";

const ALL_EVENTS = [
  "problem.created",
  "problem.solved",
  "solution.generated",
  "node.completed",
  "node.status_changed",
  "comment.added",
] as const;

const createSchema = z.object({
  url: z.string().url(),
  events: z.array(z.enum(ALL_EVENTS)).min(1),
});

export async function GET(_req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const webhooks = await prisma.webhook.findMany({
      where: { userId: session.user.id },
      select: { id: true, url: true, events: true, active: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ webhooks });
  } catch (error) {
    console.error("Error listing webhooks:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const parsed = createSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const secret = randomBytes(32).toString("hex");

    const webhook = await prisma.webhook.create({
      data: {
        userId: session.user.id,
        url: parsed.data.url,
        events: parsed.data.events,
        secret,
        active: true,
      },
      select: { id: true, url: true, events: true, active: true, createdAt: true },
    });

    // Return secret ONCE on creation
    return NextResponse.json({ ...webhook, secret }, { status: 201 });
  } catch (error) {
    console.error("Error creating webhook:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
