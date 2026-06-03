import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseMentions } from "@/lib/parse-mentions";
import { z } from "zod";

const replySchema = z.object({
  content: z.string().min(1).max(2000),
});

// Helper function to create notifications for mentions
async function createMentionNotifications(
  commentId: string,
  mentions: string[],
  authorId: string,
  problemId: string
) {
  if (mentions.length === 0) return;

  const users = await prisma.user.findMany({
    where: {
      name: {
        in: mentions,
      },
      NOT: {
        id: authorId,
      },
    },
    select: {
      id: true,
      name: true,
    },
  });

  if (users.length === 0) return;

  await prisma.mention.createMany({
    data: users.map((user) => ({
      commentId,
      mentionedUserId: user.id,
      notified: true,
    })),
  });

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

// POST /api/comments/[id]/reply - Reply to a comment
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

    const body = await req.json();
    const validation = replySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid input", details: validation.error.errors },
        { status: 400 }
      );
    }

    const { content } = validation.data;

    // Find the parent comment
    const parentComment = await prisma.comment.findUnique({
      where: { id },
      include: {
        problem: true,
      },
    });

    if (!parentComment) {
      return NextResponse.json(
        { error: "Parent comment not found" },
        { status: 404 }
      );
    }

    if (parentComment.deletedAt) {
      return NextResponse.json(
        { error: "Cannot reply to deleted comment" },
        { status: 400 }
      );
    }

    // Verify user has access to the problem
    const problem = await prisma.problem.findFirst({
      where: {
        id: parentComment.problemId,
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

    // Create the reply
    const reply = await prisma.comment.create({
      data: {
        problemId: parentComment.problemId,
        nodeId: parentComment.nodeId,
        content,
        parentId: id,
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
      reply.id,
      mentions,
      session.user.id,
      parentComment.problemId
    );

    // Notify the parent comment author
    if (parentComment.userId !== session.user.id) {
      await prisma.notification.create({
        data: {
          userId: parentComment.userId,
          type: "comment_reply",
          title: "New reply to your comment",
          message: `${session.user.name || "Someone"} replied to your comment`,
          link: `/dashboard/problems/${parentComment.problemId}`,
        },
      });
    }

    return NextResponse.json(reply, { status: 201 });
  } catch (error) {
    console.error("Error creating reply:", error);
    return NextResponse.json(
      { error: "Failed to create reply" },
      { status: 500 }
    );
  }
}
