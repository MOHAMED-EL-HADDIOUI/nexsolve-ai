import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  days: z.number().int().min(1).max(90),
});

async function requireAdmin(): Promise<{ ok: true } | NextResponse> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isAdmin: true },
  });
  if (!user?.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return { ok: true };
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin();
  if (guard instanceof NextResponse) return guard;

  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const { id } = await params;
  const target = await prisma.user.findUnique({
    where: { id },
    select: { id: true, trialExtendedUntil: true },
  });
  if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });

  // Extend from whichever is later — current trialExtendedUntil or now.
  const base =
    target.trialExtendedUntil && target.trialExtendedUntil > new Date()
      ? target.trialExtendedUntil
      : new Date();
  const newUntil = new Date(base.getTime() + parsed.data.days * 86_400_000);

  const updated = await prisma.user.update({
    where: { id },
    data: { trialExtendedUntil: newUntil },
    select: { id: true, email: true, trialExtendedUntil: true },
  });

  return NextResponse.json(updated);
}
