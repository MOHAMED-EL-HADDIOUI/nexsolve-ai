import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateApiKey, requireScope } from "@/lib/api-auth";
import { z } from "zod";

const updateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().min(1).optional(),
  status: z.enum(["DRAFT", "IN_PROGRESS", "SOLVED", "ARCHIVED"]).optional(),
});

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await authenticateApiKey(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!requireScope(ctx, "problems:read"))
    return NextResponse.json({ error: "Insufficient scope" }, { status: 403 });

  const { id } = await params;
  const problem = await prisma.problem.findFirst({
    where: { id, userId: ctx.userId },
    include: {
      solutions: {
        where: { isActive: true },
        select: { nodeId: true, content: true, version: true },
      },
    },
  });

  if (!problem) return NextResponse.json({ error: "Problem not found" }, { status: 404 });
  return NextResponse.json({ data: problem });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await authenticateApiKey(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!requireScope(ctx, "problems:write"))
    return NextResponse.json({ error: "Insufficient scope" }, { status: 403 });

  const { id } = await params;
  const problem = await prisma.problem.findFirst({ where: { id, userId: ctx.userId } });
  if (!problem) return NextResponse.json({ error: "Problem not found" }, { status: 404 });

  const parsed = updateSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success)
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });

  const updated = await prisma.problem.update({ where: { id }, data: parsed.data });
  return NextResponse.json({ data: updated });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await authenticateApiKey(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!requireScope(ctx, "problems:write"))
    return NextResponse.json({ error: "Insufficient scope" }, { status: 403 });

  const { id } = await params;
  const problem = await prisma.problem.findFirst({ where: { id, userId: ctx.userId } });
  if (!problem) return NextResponse.json({ error: "Problem not found" }, { status: 404 });

  await prisma.problem.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
