import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserSubscriptionTier } from "@/lib/permissions";
import { z } from "zod";

const createSchema = z.object({
  name: z.string().min(2).max(80),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const tier = await getUserSubscriptionTier(session.user.id);
    if (tier !== "ENTERPRISE") {
      return NextResponse.json(
        { error: "Team features require an Enterprise subscription" },
        { status: 403 }
      );
    }

    const parsed = createSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const team = await prisma.team.create({
      data: {
        name: parsed.data.name,
        members: {
          create: { userId: session.user.id, role: "OWNER" },
        },
      },
      include: {
        members: { include: { user: { select: { id: true, name: true, image: true } } } },
      },
    });

    return NextResponse.json(team, { status: 201 });
  } catch (error) {
    console.error("Error creating team:", error);
    return NextResponse.json({ error: "Failed to create team" }, { status: 500 });
  }
}

export async function GET(_req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const teams = await prisma.team.findMany({
      where: { members: { some: { userId: session.user.id } } },
      include: {
        members: {
          include: { user: { select: { id: true, name: true, image: true } } },
        },
        _count: { select: { problems: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(teams);
  } catch (error) {
    console.error("Error fetching teams:", error);
    return NextResponse.json({ error: "Failed to fetch teams" }, { status: 500 });
  }
}
