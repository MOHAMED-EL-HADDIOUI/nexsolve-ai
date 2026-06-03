import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { grantCredits } from "@/lib/credits";
import Stripe from "stripe";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const headersList = await headers();
  const signature = headersList.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "No signature" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (error) {
    console.error("Webhook signature verification failed:", error);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;

        if (!userId) {
          throw new Error("No userId in session metadata");
        }

        // One-time credit pack purchase (mode: "payment", not subscription).
        if (session.metadata?.type === "credit_pack") {
          const credits = Number(session.metadata.credits);
          if (!Number.isFinite(credits) || credits <= 0) {
            throw new Error("Invalid credit pack amount");
          }
          await grantCredits({
            userId,
            amount: credits,
            type: "PURCHASE",
            description: `Credit pack: ${session.metadata.packId}`,
            externalId: session.id,
            metadata: {
              packId: session.metadata.packId,
              amountPaid: session.amount_total,
              currency: session.currency,
            },
          });
          break;
        }

        const subscription = await stripe.subscriptions.retrieve(
          session.subscription as string
        );

        const isPro = subscription.items.data[0].price.id === process.env.STRIPE_PRICE_ID_PRO;
        const tier: "PRO" | "ENTERPRISE" = isPro ? "PRO" : "ENTERPRISE";

        const existingSub = await prisma.subscription.findFirst({
          where: { userId },
        });

        const subData = {
          tier,
          status: "ACTIVE" as const,
          stripeCustomerId: session.customer as string,
          stripeSubscriptionId: subscription.id,
          stripePriceId: subscription.items.data[0].price.id,
          currentPeriodStart: new Date(subscription.current_period_start * 1000),
          currentPeriodEnd: new Date(subscription.current_period_end * 1000),
        };

        if (existingSub) {
          await prisma.subscription.update({
            where: { id: existingSub.id },
            data: subData,
          });
        } else {
          await prisma.subscription.create({
            data: {
              userId,
              ...subData,
            },
          });
        }
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;

        await prisma.subscription.updateMany({
          where: { stripeSubscriptionId: subscription.id },
          data: {
            status: subscription.status === "active" ? "ACTIVE" : "CANCELED",
            currentPeriodStart: new Date(subscription.current_period_start * 1000),
            currentPeriodEnd: new Date(subscription.current_period_end * 1000),
            cancelAtPeriodEnd: subscription.cancel_at_period_end,
          },
        });
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;

        await prisma.subscription.updateMany({
          where: { stripeSubscriptionId: subscription.id },
          data: {
            tier: "FREE",
            status: "CANCELED",
            stripeSubscriptionId: null,
            stripePriceId: null,
          },
        });
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Error processing webhook:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
