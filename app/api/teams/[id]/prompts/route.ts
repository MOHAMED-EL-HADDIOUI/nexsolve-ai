import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasTeamPermission } from "@/lib/permissions";
import { z } from "zod";

const createSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(300).optional(),
  promptText: z.string().min(10).max(4000),
  category: z.enum(["decompose", "solution", "chat", "general"]).default("general"),
});

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const canRead = await hasTeamPermission(session.user.id, id, "read");
    if (!canRead) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const prompts = await prisma.customPrompt.findMany({
      where: { teamId: id, isActive: true },
      select: {
        id: true,
        name: true,
        description: true,
        promptText: true,
        category: true,
        createdAt: true,
        createdBy: { select: { name: true, image: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ prompts });
  } catch (error) {
    console.error("Error listing prompts:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const canWrite = await hasTeamPermission(session.user.id, id, "write");
    if (!canWrite) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const parsed = createSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const prompt = await prisma.customPrompt.create({
      data: {
        ...parsed.data,
        teamId: id,
        createdById: session.user.id,
      },
      select: {
        id: true,
        name: true,
        description: true,
        promptText: true,
        category: true,
        createdAt: true,
      },
    });

    return NextResponse.json(prompt, { status: 201 });
  } catch (error) {
    console.error("Error creating prompt:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
