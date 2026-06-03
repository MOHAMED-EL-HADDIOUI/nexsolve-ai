import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { randomBytes } from "crypto";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Generates a new HMAC signing secret for an existing webhook. The new
// secret is returned ONCE; existing payloads signed with the old secret
// won't validate after this call.
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await prisma.webhook.findFirst({
    where: { id, userId: session.user.id },
    select: { id: true },
  });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const secret = randomBytes(32).toString("hex");
  const updated = await prisma.webhook.update({
    where: { id },
    data: { secret },
    select: { id: true, url: true, events: true, active: true },
  });

  return NextResponse.json({ ...updated, secret });
}
