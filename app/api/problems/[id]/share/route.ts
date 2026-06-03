import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "crypto";

// POST /api/problems/[id]/share - Generate share token
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Verify user owns the problem
    const problem = await prisma.problem.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!problem) {
      return NextResponse.json(
        { error: "Problem not found or you don't have permission" },
        { status: 404 }
      );
    }

    // Generate random share token
    const shareToken = randomBytes(16).toString("hex");

    // Update problem with share token
    const updatedProblem = await prisma.problem.update({
      where: { id },
      data: {
        shareToken,
        isPublic: true,
      },
    });

    const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/share/${shareToken}`;

    return NextResponse.json({
      shareToken,
      shareUrl,
      isPublic: true,
    });
  } catch (error) {
    console.error("Error creating share link:", error);
    return NextResponse.json(
      { error: "Failed to create share link" },
      { status: 500 }
    );
  }
}

// DELETE /api/problems/[id]/share - Revoke share token
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Verify user owns the problem
    const problem = await prisma.problem.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!problem) {
      return NextResponse.json(
        { error: "Problem not found or you don't have permission" },
        { status: 404 }
      );
    }

    // Remove share token
    await prisma.problem.update({
      where: { id },
      data: {
        shareToken: null,
        isPublic: false,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error revoking share link:", error);
    return NextResponse.json(
      { error: "Failed to revoke share link" },
      { status: 500 }
    );
  }
}
