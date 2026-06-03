import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-02-24.acacia",
  typescript: true,
});

export const STRIPE_PLANS = {
  FREE: {
    name: "Free",
    price: 0,
    problemsPerMonth: 3,
    features: ["3 problems per month", "Basic AI analysis", "Export to PDF/Markdown"],
  },
  PRO: {
    name: "Pro",
    price: 19,
    priceId: process.env.STRIPE_PRICE_ID_PRO!,
    problemsPerMonth: -1, // unlimited
    features: [
      "Unlimited problems",
      "File uploads",
      "Advanced AI analysis",
      "Priority support",
      "Export to PDF/Markdown",
    ],
  },
  ENTERPRISE: {
    name: "Enterprise",
    price: 99,
    priceId: process.env.STRIPE_PRICE_ID_ENTERPRISE!,
    problemsPerMonth: -1,
    features: [
      "Everything in Pro",
      "Team collaboration",
      "Role-based access",
      "API access",
      "Dedicated support",
      "Custom integrations",
    ],
  },
};

export async function createCheckoutSession(
  userId: string,
  priceId: string,
  email: string
): Promise<string> {
  const session = await stripe.checkout.sessions.create({
    customer_email: email,
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    mode: "subscription",
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing?canceled=true`,
    metadata: {
      userId,
    },
  });

  return session.url!;
}

export async function createPortalSession(customerId: string): Promise<string> {
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/settings`,
  });

  return session.url;
}

// One-time payment for credit packs (mode: "payment", not "subscription")
export async function createCreditPackCheckout(params: {
  userId: string;
  email: string;
  packId: string;
  credits: number;
  priceCents: number;
}): Promise<string> {
  const session = await stripe.checkout.sessions.create({
    customer_email: params.email,
    line_items: [
      {
        price_data: {
          currency: "usd",
          unit_amount: params.priceCents,
          product_data: {
            name: `NexSolve AI · ${params.credits.toLocaleString()} credits`,
            description: `One-time purchase of ${params.credits} AI credits`,
          },
        },
        quantity: 1,
      },
    ],
    mode: "payment",
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/settings/billing?credits=success`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/settings/billing?credits=canceled`,
    metadata: {
      userId: params.userId,
      type: "credit_pack",
      packId: params.packId,
      credits: String(params.credits),
    },
  });

  return session.url!;
}
