import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/share/[token] - Public route to get shared problem
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;

    // Find problem by share token
    const problem = await prisma.problem.findFirst({
      where: {
        shareToken: token,
        isPublic: true,
      },
      include: {
        solutions: {
          where: {
            isActive: true,
          },
          select: {
            id: true,
            nodeId: true,
            content: true,
            version: true,
            createdAt: true,
          },
        },
        user: {
          select: {
            name: true,
            image: true,
          },
        },
      },
    });

    if (!problem) {
      return NextResponse.json(
        { error: "Shared problem not found or link has been revoked" },
        { status: 404 }
      );
    }

    // Return problem without sensitive data
    return NextResponse.json({
      id: problem.id,
      title: problem.title,
      description: problem.description,
      status: problem.status,
      treeData: problem.treeData,
      solutions: problem.solutions,
      createdAt: problem.createdAt,
      updatedAt: problem.updatedAt,
      author: {
        name: problem.user.name,
        image: problem.user.image,
      },
    });
  } catch (error) {
    console.error("Error fetching shared problem:", error);
    return NextResponse.json(
      { error: "Failed to fetch shared problem" },
      { status: 500 }
    );
  }
}
