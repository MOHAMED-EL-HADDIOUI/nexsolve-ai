import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { findNodeById, updateNodeInTree } from "@/lib/progress";
import { triggerProblemEvent } from "@/lib/pusher";
import { fireWebhooks } from "@/lib/integrations/webhooks";
import { sendSlackMessage, buildProblemSolvedBlock } from "@/lib/integrations/slack";
import type { NodeStatus, ProblemNode } from "@/types";
import type { Prisma } from "@prisma/client";
import { z } from "zod";

const bodySchema = z.object({
  status: z.enum(["TODO", "IN_PROGRESS", "COMPLETED", "BLOCKED"]),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; nodeId: string }> }
) {
  try {
    const { id, nodeId } = await params;
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { status } = parsed.data;

    const problem = await prisma.problem.findFirst({
      where: {
        id,
        OR: [
          { userId: session.user.id },
          {
            team: {
              members: { some: { userId: session.user.id, role: { in: ["OWNER", "EDITOR"] } } },
            },
          },
        ],
      },
    });

    if (!problem) {
      return NextResponse.json({ error: "Problem not found" }, { status: 404 });
    }

    const treeData = problem.treeData as unknown as ProblemNode;
    const node = findNodeById(treeData, nodeId);

    if (!node) {
      return NextResponse.json({ error: "Node not found" }, { status: 404 });
    }

    const previousStatus: NodeStatus = node.status ?? "TODO";
    const completedAt = status === "COMPLETED" ? new Date().toISOString() : null;

    const updatedTree = updateNodeInTree(treeData, nodeId, { status, completedAt });

    await prisma.$transaction([
      prisma.problem.update({
        where: { id },
        data: { treeData: updatedTree as unknown as Prisma.JsonObject },
      }),
      prisma.activityLog.create({
        data: {
          problemId: id,
          nodeId,
          userId: session.user.id,
          type: "status_changed",
          metadata: {
            previousStatus,
            newStatus: status,
            nodeTitle: node.title,
          },
        },
      }),
    ]);

    // Broadcast to other collaborators (fire-and-forget)
    triggerProblemEvent(id, "node:status_changed", {
      nodeId,
      status,
      completedAt,
      previousStatus,
      userId: session.user.id,
      nodeTitle: node.title,
    });

    // Fire outbound integrations for COMPLETED nodes
    if (status === "COMPLETED") {
      const problemUrl = `${process.env.NEXTAUTH_URL}/dashboard/problems/${id}`;
      const webhookPayload = {
        problemId: id,
        problemTitle: problem.title,
        nodeId,
        nodeTitle: node.title,
        url: problemUrl,
      };
      fireWebhooks(session.user.id, "node.completed", webhookPayload).catch(() => {});
      sendSlackMessage(
        session.user.id,
        buildProblemSolvedBlock(problem.title, node.title, problemUrl)
      ).catch(() => {});
    }

    return NextResponse.json({
      nodeId,
      status,
      completedAt,
      previousStatus,
    });
  } catch (error) {
    console.error("Error updating node status:", error);
    return NextResponse.json({ error: "Failed to update node status" }, { status: 500 });
  }
}
