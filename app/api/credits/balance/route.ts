import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getBalance, FREE_MONTHLY_GRANT, CREDIT_PACKS } from "@/lib/credits";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [credits, recent] = await Promise.all([
    getBalance(session.user.id),
    prisma.creditTransaction.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 25,
      select: { id: true, amount: true, type: true, description: true, createdAt: true },
    }),
  ]);

  return NextResponse.json({
    credits,
    monthlyGrant: FREE_MONTHLY_GRANT,
    packs: CREDIT_PACKS,
    recent,
  });
}
