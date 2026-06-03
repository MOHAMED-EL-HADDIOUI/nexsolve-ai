import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CREDIT_PACKS, FREE_MONTHLY_GRANT } from "@/lib/credits";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CreditPackButtons } from "@/components/billing/credit-pack-buttons";
import { Sparkles } from "lucide-react";

function formatAmount(amount: number, type: string): string {
  const sign = amount >= 0 ? "+" : "";
  return `${sign}${amount} (${type})`;
}

export default async function BillingPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/auth/signin");

  const [balance, subscription, recent, monthlyBudget] = await Promise.all([
    prisma.creditBalance.findUnique({ where: { userId: session.user.id } }),
    prisma.subscription.findFirst({
      where: { userId: session.user.id },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.creditTransaction.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
    prisma.monthlyBudget.findUnique({
      where: {
        userId_month: {
          userId: session.user.id,
          month: new Date().toISOString().slice(0, 7),
        },
      },
    }),
  ]);

  const tier = subscription?.tier ?? "FREE";
  const credits = balance?.credits ?? 0;
  const packs = Object.entries(CREDIT_PACKS).map(([id, p]) => ({ id, ...p }));

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Billing & Credits</h1>
        <p className="text-muted-foreground">
          Manage your plan, AI credits, and one-time credit packs.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <span className="text-lg">{tier} Plan</span>
                <Badge>{subscription?.status ?? "ACTIVE"}</Badge>
              </CardTitle>
              <CardDescription>
                {tier === "FREE" && `${FREE_MONTHLY_GRANT} free AI credits per month`}
                {tier === "PRO" && "Unlimited AI within monthly $ budget"}
                {tier === "ENTERPRISE" && "Unlimited AI, no per-user budget"}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              {tier === "FREE" && (
                <Link href="/pricing">
                  <Button>Upgrade</Button>
                </Link>
              )}
              {(tier === "PRO" || tier === "ENTERPRISE") && subscription?.stripeCustomerId && (
                <form action="/api/stripe/portal" method="POST">
                  <Button type="submit" variant="outline">
                    Manage subscription
                  </Button>
                </form>
              )}
            </div>
          </div>
        </CardHeader>
        {subscription?.currentPeriodEnd && (
          <CardContent className="text-sm text-muted-foreground">
            {subscription.cancelAtPeriodEnd ? (
              <p>Ends {new Date(subscription.currentPeriodEnd).toLocaleDateString()}</p>
            ) : (
              <p>Renews {new Date(subscription.currentPeriodEnd).toLocaleDateString()}</p>
            )}
          </CardContent>
        )}
      </Card>

      {/* PRO budget warning */}
      {tier === "PRO" && monthlyBudget?.blockedAt && (
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">Monthly AI budget reached</CardTitle>
            <CardDescription>
              You hit your $5 monthly AI cap on{" "}
              {new Date(monthlyBudget.blockedAt).toLocaleDateString()}. AI requests will resume
              next month, or upgrade to Enterprise for a higher cap.
            </CardDescription>
          </CardHeader>
        </Card>
      )}
      {tier === "PRO" && monthlyBudget?.warnedAt && !monthlyBudget?.blockedAt && (
        <Card className="border-amber-400">
          <CardHeader>
            <CardTitle className="text-amber-700">Approaching monthly AI budget</CardTitle>
            <CardDescription>
              You&apos;ve used at least 80% of your monthly AI spend cap. AI requests will be
              blocked when you hit 100%.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Credits
          </CardTitle>
          <CardDescription>
            {tier === "FREE"
              ? "FREE accounts get a monthly grant and can top up with one-time packs."
              : "Your plan has unlimited AI within budget. Packs are optional."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <p className="text-4xl font-bold">{credits.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">credits available</p>
          </div>
          {tier === "FREE" && <CreditPackButtons packs={packs} />}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent transactions</CardTitle>
          <CardDescription>Last 25 credit movements</CardDescription>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <p className="text-sm text-muted-foreground">No transactions yet.</p>
          ) : (
            <ul className="divide-y">
              {recent.map((t) => (
                <li key={t.id} className="py-2 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium">{t.description ?? t.type}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(t.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={
                      t.amount >= 0 ? "text-green-600 font-medium" : "text-zinc-600 font-medium"
                    }
                  >
                    {formatAmount(t.amount, t.type)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
