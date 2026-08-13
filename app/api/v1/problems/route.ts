import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateApiKey, requireScope } from "@/lib/api-auth";
import { z } from "zod";

const createSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(1),
});

export async function GET(req: NextRequest) {
  const ctx = await authenticateApiKey(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!requireScope(ctx, "problems:read")) {
    return NextResponse.json({ error: "Insufficient scope" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const pageSize = Math.min(50, parseInt(searchParams.get("pageSize") ?? "20", 10));

  const [problems, total] = await Promise.all([
    prisma.problem.findMany({
      where: { userId: ctx.userId },
      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.problem.count({ where: { userId: ctx.userId } }),
  ]);

  return NextResponse.json({
    data: problems,
    pagination: { page, pageSize, total, pages: Math.ceil(total / pageSize) },
  });
}

export async function POST(req: NextRequest) {
  const ctx = await authenticateApiKey(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!requireScope(ctx, "problems:write")) {
    return NextResponse.json({ error: "Insufficient scope" }, { status: 403 });
  }

  const parsed = createSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success)
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });

  const problem = await prisma.problem.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      treeData: {
        id: "root",
        title: parsed.data.title,
        description: parsed.data.description,
        children: [],
      },
      userId: ctx.userId,
      status: "DRAFT",
    },
  });

  return NextResponse.json({ data: problem }, { status: 201 });
}
