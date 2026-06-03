import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { createCreditPackCheckout } from "@/lib/stripe";
import { CREDIT_PACKS, isCreditPackId } from "@/lib/credits";

const schema = z.object({
  packId: z.string().refine(isCreditPackId, { message: "Invalid pack" }),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const pack = CREDIT_PACKS[parsed.data.packId as keyof typeof CREDIT_PACKS];

  try {
    const url = await createCreditPackCheckout({
      userId: session.user.id,
      email: session.user.email,
      packId: parsed.data.packId,
      credits: pack.credits,
      priceCents: pack.priceCents,
    });
    return NextResponse.json({ url });
  } catch (err) {
    console.error("credit pack checkout error", err);
    return NextResponse.json({ error: "Checkout failed" }, { status: 500 });
  }
}
