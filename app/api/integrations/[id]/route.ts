import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const integration = await prisma.integration.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!integration) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (integration.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.integration.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting integration:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const integration = await prisma.integration.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!integration) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (integration.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { active } = await req.json();
    const updated = await prisma.integration.update({
      where: { id },
      data: { active: Boolean(active) },
      select: { id: true, provider: true, active: true, updatedAt: true },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating integration:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
