import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST /api/templates/[id]/use - Instantiate template as a new problem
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

    // Fetch template
    const template = await prisma.template.findUnique({
      where: { id },
    });

    if (!template) {
      return NextResponse.json(
        { error: "Template not found" },
        { status: 404 }
      );
    }

    // Check subscription limits for FREE tier
    const subscription = await prisma.subscription.findFirst({
      where: { userId: session.user.id },
    });

    const tier = subscription?.tier || "FREE";

    if (tier === "FREE") {
      const currentMonth = new Date();
      currentMonth.setDate(1);
      currentMonth.setHours(0, 0, 0, 0);

      const problemCount = await prisma.problem.count({
        where: {
          userId: session.user.id,
          createdAt: {
            gte: currentMonth,
          },
        },
      });

      if (problemCount >= 3) {
        return NextResponse.json(
          {
            error: "Free tier limit reached. Upgrade to Pro for unlimited problems.",
          },
          { status: 403 }
        );
      }
    }

    // Deep clone the template structure
    const treeData = JSON.parse(JSON.stringify(template.structure));

    // Create problem from template
    const problem = await prisma.problem.create({
      data: {
        title: template.title,
        description: template.description,
        treeData,
        userId: session.user.id,
        status: "DRAFT",
      },
    });

    // Increment template usage count
    await prisma.template.update({
      where: { id },
      data: {
        usageCount: {
          increment: 1,
        },
      },
    });

    return NextResponse.json(problem, { status: 201 });
  } catch (error) {
    console.error("Error using template:", error);
    return NextResponse.json(
      { error: "Failed to create problem from template" },
      { status: 500 }
    );
  }
}
