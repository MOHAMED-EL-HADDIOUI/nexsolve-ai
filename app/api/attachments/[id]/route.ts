import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { del } from "@vercel/blob";

// DELETE /api/attachments/[id] - Delete attachment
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

    // Find the attachment
    const attachment = await prisma.attachment.findUnique({
      where: { id },
      include: {
        problem: true,
      },
    });

    if (!attachment) {
      return NextResponse.json(
        { error: "Attachment not found" },
        { status: 404 }
      );
    }

    // Verify user has permission to delete
    // User must be the uploader OR the problem owner
    const isUploader = attachment.uploadedById === session.user.id;
    const isProblemOwner = attachment.problem.userId === session.user.id;

    // Check if user is a team member with edit rights
    let isTeamEditor = false;
    if (attachment.problem.teamId) {
      const teamMember = await prisma.teamMember.findFirst({
        where: {
          teamId: attachment.problem.teamId,
          userId: session.user.id,
          role: {
            in: ["OWNER", "EDITOR"],
          },
        },
      });
      isTeamEditor = !!teamMember;
    }

    if (!isUploader && !isProblemOwner && !isTeamEditor) {
      return NextResponse.json(
        { error: "You don't have permission to delete this attachment" },
        { status: 403 }
      );
    }

    // Delete from Vercel Blob
    try {
      await del(attachment.blobUrl);
    } catch (blobError) {
      console.error("Error deleting from Vercel Blob:", blobError);
      // Continue with DB deletion even if blob deletion fails
    }

    // Delete from database
    await prisma.attachment.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error("Error deleting attachment:", error);
    return NextResponse.json(
      { error: "Failed to delete attachment" },
      { status: 500 }
    );
  }
}
