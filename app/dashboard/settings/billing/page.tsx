import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CREDIT_PACKS, FREE_MONTHLY_GRANT } from "@/lib/credits";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CreditPackButtons } from "@/components/billing/credit-pack-buttons";
import { Sparkles, CreditCard, AlertTriangle, Receipt } from "lucide-react";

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
    <div className="p-5 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Billing & Credits</h1>
        <p className="text-sm text-muted-foreground/70">
          Manage your plan, AI credits, and transactions
        </p>
      </div>

      {/* Plan Card */}
      <Card className="border-border/40 bg-card/50 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-primary/10">
                <CreditCard className="h-4 w-4 text-primary" />
              </div>
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  {tier} Plan
                  <Badge variant="secondary" className="text-[10px]">
                    {subscription?.status ?? "ACTIVE"}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  {tier === "FREE" && `${FREE_MONTHLY_GRANT} free AI credits per month`}
                  {tier === "PRO" && "Unlimited AI within monthly $5 budget"}
                  {tier === "ENTERPRISE" && "Unlimited AI, no per-user budget"}
                </CardDescription>
              </div>
            </div>
            <div className="flex gap-2">
              {tier === "FREE" && (
                <Link href="/pricing">
                  <Button size="sm">Upgrade</Button>
                </Link>
              )}
              {(tier === "PRO" || tier === "ENTERPRISE") && subscription?.stripeCustomerId && (
                <form action="/api/stripe/portal" method="POST">
                  <Button type="submit" variant="outline" size="sm">
                    Manage
                  </Button>
                </form>
              )}
            </div>
          </div>
        </CardHeader>
        {subscription?.currentPeriodEnd && (
          <CardContent className="text-sm text-muted-foreground/70 pt-0">
            {subscription.cancelAtPeriodEnd ? (
              <p>Ends {new Date(subscription.currentPeriodEnd).toLocaleDateString()}</p>
            ) : (
              <p>Renews {new Date(subscription.currentPeriodEnd).toLocaleDateString()}</p>
            )}
          </CardContent>
        )}
      </Card>

      {/* PRO budget warnings */}
      {tier === "PRO" && monthlyBudget?.blockedAt && (
        <Card className="border-destructive/30 bg-card/50">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <CardTitle className="text-sm text-destructive">Monthly AI budget reached</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>
              You hit your $5 monthly AI cap on{" "}
              {new Date(monthlyBudget.blockedAt).toLocaleDateString()}. AI requests will resume next
              month, or upgrade to Enterprise.
            </CardDescription>
          </CardContent>
        </Card>
      )}
      {tier === "PRO" && monthlyBudget?.warnedAt && !monthlyBudget?.blockedAt && (
        <Card className="border-warning/30 bg-card/50">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning" />
              <CardTitle className="text-sm text-warning">Approaching monthly budget</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>
              You&apos;ve used at least 80% of your monthly AI spend cap.
            </CardDescription>
          </CardContent>
        </Card>
      )}

      {/* AI Credits */}
      <Card className="border-border/40 bg-card/50 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-primary/10">
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base">AI Credits</CardTitle>
              <CardDescription>
                {tier === "FREE"
                  ? "FREE accounts get a monthly grant and can top up with packs."
                  : "Unlimited AI within budget. Packs are optional."}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5 pt-3">
          <div className="flex items-baseline gap-2">
            <p className="text-4xl font-extrabold tracking-tight">{credits.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground/70">credits available</p>
          </div>
          {tier === "FREE" && <CreditPackButtons packs={packs} />}
        </CardContent>
      </Card>

      {/* Transactions */}
      <Card className="border-border/40 bg-card/50 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-primary/10">
              <Receipt className="h-4 w-4 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base">Recent Transactions</CardTitle>
              <CardDescription>Last 25 credit movements</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-3">
          {recent.length === 0 ? (
            <p className="text-sm text-muted-foreground/60 py-4 text-center">
              No transactions yet.
            </p>
          ) : (
            <div className="divide-y divide-border/20">
              {recent.map((t) => (
                <div key={t.id} className="py-3 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-sm">{t.description ?? t.type}</p>
                    <p className="text-xs text-muted-foreground/50 font-mono mt-0.5">
                      {new Date(t.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={
                      t.amount >= 0
                        ? "text-emerald-600 dark:text-emerald-400 font-semibold"
                        : "text-muted-foreground font-semibold"
                    }
                  >
                    {t.amount >= 0 ? "+" : ""}
                    {t.amount}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
