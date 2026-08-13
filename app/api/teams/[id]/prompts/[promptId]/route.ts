import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasTeamPermission } from "@/lib/permissions";
import { z } from "zod";

const updateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(300).optional(),
  promptText: z.string().min(10).max(4000).optional(),
  category: z.enum(["decompose", "solution", "chat", "general"]).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; promptId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id, promptId } = await params;
    const canWrite = await hasTeamPermission(session.user.id, id, "write");
    if (!canWrite) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const existing = await prisma.customPrompt.findFirst({
      where: { id: promptId, teamId: id },
    });
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const parsed = updateSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const updated = await prisma.customPrompt.update({
      where: { id: promptId },
      data: parsed.data,
      select: {
        id: true,
        name: true,
        description: true,
        promptText: true,
        category: true,
        isActive: true,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating prompt:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; promptId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id, promptId } = await params;
    const canAdmin = await hasTeamPermission(session.user.id, id, "admin");
    if (!canAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    await prisma.customPrompt.deleteMany({
      where: { id: promptId, teamId: id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting prompt:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
