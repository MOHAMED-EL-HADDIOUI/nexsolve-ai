import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const integrations = await prisma.integration.findMany({
      where: { userId: session.user.id },
      select: {
        id: true,
        provider: true,
        active: true,
        metadata: true,
        createdAt: true,
        updatedAt: true,
        // Never return tokens
      },
    });

    return NextResponse.json({ integrations });
  } catch (error) {
    console.error("Error listing integrations:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
