import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { parseMentions } from "@/lib/parse-mentions";
import { triggerProblemEvent } from "@/lib/pusher";
import { z } from "zod";

// Validation schema
const createCommentSchema = z.object({
  problemId: z.string(),
  nodeId: z.string().optional(),
  content: z.string().min(1).max(2000),
  parentId: z.string().optional(),
});

const listCommentsSchema = z.object({
  nodeId: z.string().optional(),
  problemId: z.string().optional(),
  page: z.string().optional(),
  pageSize: z.string().optional(),
});

// Helper function to create notifications for mentions
async function createMentionNotifications(
  commentId: string,
  mentions: string[],
  authorId: string,
  problemId: string
) {
  if (mentions.length === 0) return;

  // Find users by username (assuming username is stored in name field)
  const users = await prisma.user.findMany({
    where: {
      name: {
        in: mentions,
      },
      NOT: {
        id: authorId, // Don't notify the author
      },
    },
    select: {
      id: true,
      name: true,
    },
  });

  if (users.length === 0) return;

  // Create Mention records
  await prisma.mention.createMany({
    data: users.map((user) => ({
      commentId,
      mentionedUserId: user.id,
      notified: true,
    })),
  });

  // Create Notification records
  const author = await prisma.user.findUnique({
    where: { id: authorId },
    select: { name: true },
  });

  await prisma.notification.createMany({
    data: users.map((user) => ({
      userId: user.id,
      type: "mention",
      title: "You were mentioned",
      message: `${author?.name || "Someone"} mentioned you in a comment`,
      link: `/dashboard/problems/${problemId}`,
    })),
  });
}

// POST /api/comments - Create a new comment
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validation = createCommentSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid input", details: validation.error.errors },
        { status: 400 }
      );
    }

    const { problemId, nodeId, content, parentId } = validation.data;

    // Verify user has access to the problem
    const problem = await prisma.problem.findFirst({
      where: {
        id: problemId,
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

    // If parentId is provided, verify it exists
    if (parentId) {
      const parentComment = await prisma.comment.findUnique({
        where: { id: parentId },
      });

      if (!parentComment) {
        return NextResponse.json(
          { error: "Parent comment not found" },
          { status: 404 }
        );
      }
    }

    // Create the comment
    const comment = await prisma.comment.create({
      data: {
        problemId,
        nodeId,
        content,
        parentId,
        userId: session.user.id,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    });

    // Parse and create mentions
    const mentions = parseMentions(content);
    await createMentionNotifications(
      comment.id,
      mentions,
      session.user.id,
      problemId
    );

    // If this is a reply, notify the parent comment author
    if (parentId) {
      const parentComment = await prisma.comment.findUnique({
        where: { id: parentId },
        select: { userId: true },
      });

      if (parentComment && parentComment.userId !== session.user.id) {
        await prisma.notification.create({
          data: {
            userId: parentComment.userId,
            type: "comment_reply",
            title: "New reply to your comment",
            message: `${session.user.name || "Someone"} replied to your comment`,
            link: `/dashboard/problems/${problemId}`,
          },
        });
      }
    }

    // Broadcast to collaborators (fire-and-forget)
    triggerProblemEvent(problemId, "comment:new", {
      comment: {
        id: comment.id,
        content: comment.content,
        nodeId: comment.nodeId,
        user: comment.user,
        createdAt: comment.createdAt,
      },
      userId: session.user.id,
    });

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    console.error("Error creating comment:", error);
    return NextResponse.json(
      { error: "Failed to create comment" },
      { status: 500 }
    );
  }
}

// GET /api/comments - List comments
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const validation = listCommentsSchema.safeParse({
      nodeId: searchParams.get("nodeId") || undefined,
      problemId: searchParams.get("problemId") || undefined,
      page: searchParams.get("page") || "1",
      pageSize: searchParams.get("pageSize") || "50",
    });

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid parameters", details: validation.error.errors },
        { status: 400 }
      );
    }

    const { nodeId, problemId, page, pageSize } = validation.data;
    const pageNum = parseInt(page || "1");
    const pageSizeNum = parseInt(pageSize || "50");

    if (!problemId && !nodeId) {
      return NextResponse.json(
        { error: "Either problemId or nodeId is required" },
        { status: 400 }
      );
    }

    // Build where clause
    const where: Prisma.CommentWhereInput = {
      deletedAt: null,
    };

    if (problemId) {
      where.problemId = problemId;
    }

    if (nodeId) {
      where.nodeId = nodeId;
    }

    // Only fetch top-level comments (no parentId)
    where.parentId = null;

    // Verify user has access to the problem
    // If only nodeId is provided, we need to find the problemId first
    let verifiedProblemId = problemId;

    if (!verifiedProblemId && nodeId) {
      // Find any comment with this nodeId to get the problemId
      const sampleComment = await prisma.comment.findFirst({
        where: { nodeId },
        select: { problemId: true },
      });

      if (sampleComment) {
        verifiedProblemId = sampleComment.problemId;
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

    // Fetch comments with nested replies
    const comments = await prisma.comment.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        replies: {
          where: {
            deletedAt: null,
          },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true,
              },
            },
            replies: {
              where: {
                deletedAt: null,
              },
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                  },
                },
              },
              orderBy: {
                createdAt: "asc",
              },
            },
          },
          orderBy: {
            createdAt: "asc",
          },
        },
        mentions: {
          include: {
            mentionedUser: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      skip: (pageNum - 1) * pageSizeNum,
      take: pageSizeNum,
    });

    const total = await prisma.comment.count({ where });

    return NextResponse.json({
      comments,
      pagination: {
        page: pageNum,
        pageSize: pageSizeNum,
        total,
        totalPages: Math.ceil(total / pageSizeNum),
      },
    });
  } catch (error) {
    console.error("Error fetching comments:", error);
    return NextResponse.json(
      { error: "Failed to fetch comments" },
      { status: 500 }
    );
  }
}
