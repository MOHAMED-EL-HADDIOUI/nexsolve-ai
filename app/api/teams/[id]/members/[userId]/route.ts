import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireTeamPermission } from "@/lib/permissions";
import { z } from "zod";

const updateRoleSchema = z.object({
  role: z.enum(["EDITOR", "VIEWER"]),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; userId: string }> }
) {
  try {
    const { id, userId } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await requireTeamPermission(session.user.id, id, "admin").catch(() => {
      throw new Error("FORBIDDEN");
    });

    // Cannot change owner's role
    const target = await prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId: id, userId } },
    });
    if (!target) return NextResponse.json({ error: "Member not found" }, { status: 404 });
    if (target.role === "OWNER") {
      return NextResponse.json({ error: "Cannot change owner's role" }, { status: 400 });
    }

    const parsed = updateRoleSchema.safeParse(await req.json());
    if (!parsed.success)
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });

    const updated = await prisma.teamMember.update({
      where: { teamId_userId: { teamId: id, userId } },
      data: { role: parsed.data.role },
      include: { user: { select: { id: true, name: true, email: true, image: true } } },
    });

    return NextResponse.json(updated);
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "FORBIDDEN")
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    console.error("Error updating member role:", error);
    return NextResponse.json({ error: "Failed to update member role" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; userId: string }> }
) {
  try {
    const { id, userId } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // Allow self-removal OR admin removal
    const isSelf = session.user.id === userId;
    if (!isSelf) {
      await requireTeamPermission(session.user.id, id, "admin").catch(() => {
        throw new Error("FORBIDDEN");
      });
    }

    const target = await prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId: id, userId } },
    });
    if (!target) return NextResponse.json({ error: "Member not found" }, { status: 404 });
    if (target.role === "OWNER") {
      return NextResponse.json({ error: "Cannot remove the team owner" }, { status: 400 });
    }

    await prisma.teamMember.delete({ where: { teamId_userId: { teamId: id, userId } } });
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "FORBIDDEN")
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    console.error("Error removing member:", error);
    return NextResponse.json({ error: "Failed to remove member" }, { status: 500 });
  }
}
