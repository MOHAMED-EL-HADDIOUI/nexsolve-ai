import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { z } from "zod";

const listAttachmentsSchema = z.object({
  nodeId: z.string().optional(),
  problemId: z.string().optional(),
});

// GET /api/attachments - List attachments for a problem or node
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const validation = listAttachmentsSchema.safeParse({
      nodeId: searchParams.get("nodeId") || undefined,
      problemId: searchParams.get("problemId") || undefined,
    });

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid parameters", details: validation.error.errors },
        { status: 400 }
      );
    }

    const { nodeId, problemId } = validation.data;

    if (!problemId && !nodeId) {
      return NextResponse.json(
        { error: "Either problemId or nodeId is required" },
        { status: 400 }
      );
    }

    // Build where clause
    const where: Prisma.AttachmentWhereInput = {};

    if (problemId) {
      where.problemId = problemId;
    }

    if (nodeId) {
      where.nodeId = nodeId;
    }

    // Verify user has access to the problem
    // If only nodeId is provided, we need to find the problemId first
    let verifiedProblemId = problemId;

    if (!verifiedProblemId && nodeId) {
      // Find any attachment with this nodeId to get the problemId
      const sampleAttachment = await prisma.attachment.findFirst({
        where: { nodeId },
        select: { problemId: true },
      });

      if (sampleAttachment) {
        verifiedProblemId = sampleAttachment.problemId;
      }
    }

    if (verifiedProblemId) {
      const problem = await prisma.problem.findFirst({
        where: {
          id: verifiedProblemId,
          OR: [
            { userId: session.user.id },
            {
              team: {
                members: {
                  some: {
                    userId: session.user.id,
                  },
                },
              },
            },
          ],
        },
      });

      if (!problem) {
        return NextResponse.json(
          { error: "Problem not found or access denied" },
          { status: 404 }
        );
      }
    }

    // Fetch attachments
    const attachments = await prisma.attachment.findMany({
      where,
      include: {
        uploadedBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      attachments: attachments.map((att) => ({
        id: att.id,
        filename: att.originalName,
        url: att.fileUrl,
        size: att.fileSize,
        mimeType: att.mimeType,
        uploadedBy: att.uploadedBy,
        createdAt: att.createdAt,
      })),
    });
  } catch (error) {
    console.error("Error fetching attachments:", error);
    return NextResponse.json(
      { error: "Failed to fetch attachments" },
      { status: 500 }
    );
  }
}
