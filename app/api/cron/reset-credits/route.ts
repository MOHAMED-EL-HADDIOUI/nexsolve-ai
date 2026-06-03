import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { grantCredits, FREE_MONTHLY_GRANT } from "@/lib/credits";

// Vercel Cron: schedule monthly via vercel.json.
// Grants FREE_MONTHLY_GRANT credits to every FREE-tier user (or no subscription).
// Idempotent within the same calendar month via externalId.
export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization") ?? "";
  if (!process.env.CRON_SECRET || auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const month = new Date().toISOString().slice(0, 7); // YYYY-MM
  let processed = 0;
  let granted = 0;

  // Stream users in pages; avoid loading all into memory on large tables.
  const pageSize = 500;
  let cursor: string | undefined;
  while (true) {
    const batch = await prisma.user.findMany({
      take: pageSize,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      orderBy: { id: "asc" },
      select: {
        id: true,
        subscriptions: {
          orderBy: { updatedAt: "desc" },
          take: 1,
          select: { tier: true, status: true },
        },
      },
    });
    if (batch.length === 0) break;

    for (const u of batch) {
      processed++;
      const sub = u.subscriptions[0];
      const isFree = !sub || sub.tier === "FREE" || sub.status !== "ACTIVE";
      if (!isFree) continue;

      const before = await grantCredits({
        userId: u.id,
        amount: FREE_MONTHLY_GRANT,
        type: "MONTHLY_RESET",
        description: `Monthly free grant (${month})`,
        externalId: `monthly:${u.id}:${month}`,
      });
      if (before > 0) granted++;
    }

    cursor = batch[batch.length - 1].id;
    if (batch.length < pageSize) break;
  }

  return NextResponse.json({ processed, granted, month });
}
