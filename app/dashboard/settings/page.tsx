import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AiSettingsForm } from "@/components/forms/ai-settings-form";
import Link from "next/link";
import { User, CreditCard, ShieldAlert } from "lucide-react";

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin");
  }

  const [subscription, user] = await Promise.all([
    prisma.subscription.findFirst({
      where: { userId: session.user.id },
    }),
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        customAiProvider: true,
        customApiKey: true,
        customApiUrl: true,
        customApiModel: true,
        customInputCostPerM: true,
        customOutputCostPerM: true,
      },
    }),
  ]);

  const maskedUser = user
    ? {
        ...user,
        customApiKey: user.customApiKey ? "••••••••••••••••" : null,
      }
    : null;

  const tier = subscription?.tier || "FREE";
  const status = subscription?.status || "ACTIVE";

  return (
    <div className="p-5 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground/70">Manage your account and AI configuration</p>
      </div>

      {/* Profile Section */}
      <Card className="border-border/40 bg-card/50 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-primary/10">
              <User className="h-4 w-4 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base">Profile</CardTitle>
              <CardDescription>Your account information</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-3">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-lg bg-muted/30 border border-border/20">
              <p className="text-[11px] font-semibold text-muted-foreground/60 uppercase tracking-wider mb-1">
                Name
              </p>
              <p className="text-sm font-medium">{session.user.name || "Not set"}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-muted/30 border border-border/20">
              <p className="text-[11px] font-semibold text-muted-foreground/60 uppercase tracking-wider mb-1">
                Email
              </p>
              <p className="text-sm font-medium">{session.user.email}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Settings */}
      <AiSettingsForm initialData={maskedUser} />

      {/* Subscription Section */}
      <Card className="border-border/40 bg-card/50 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-primary/10">
              <CreditCard className="h-4 w-4 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base">Subscription</CardTitle>
              <CardDescription>Manage your subscription plan</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-3.5 rounded-lg bg-muted/30 border border-border/20">
            <div>
              <div className="flex items-center gap-2.5 mb-1">
                <span className="text-lg font-bold">{tier} Plan</span>
                <Badge
                  variant={status === "ACTIVE" ? "default" : "secondary"}
                  className="text-[10px]"
                >
                  {status}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground/70">
                {tier === "FREE" && "3 problems per month"}
                {tier === "PRO" && "$19/month - Unlimited problems"}
                {tier === "ENTERPRISE" && "$99/month - Team features included"}
              </p>
            </div>
            <div className="flex gap-2">
              {tier === "FREE" && (
                <Link href="/pricing">
                  <Button size="sm">Upgrade Plan</Button>
                </Link>
              )}
              {(tier === "PRO" || tier === "ENTERPRISE") && subscription?.stripeCustomerId && (
                <form action="/api/stripe/portal" method="POST">
                  <Button type="submit" variant="outline" size="sm">
                    Manage Subscription
                  </Button>
                </form>
              )}
            </div>
          </div>

          {subscription?.currentPeriodEnd && (
            <div className="text-sm text-muted-foreground/70 px-3.5">
              {subscription.cancelAtPeriodEnd ? (
                <p>
                  Your subscription will end on{" "}
                  {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                </p>
              ) : (
                <p>
                  Next billing date: {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-destructive/30 bg-card/50 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-destructive/10">
              <ShieldAlert className="h-4 w-4 text-destructive" />
            </div>
            <div>
              <CardTitle className="text-base text-destructive">Danger Zone</CardTitle>
              <CardDescription>Irreversible actions</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-3">
          <Button variant="destructive" disabled size="sm">
            Delete Account
          </Button>
          <p className="text-xs text-muted-foreground/60 mt-2">
            Contact support to delete your account
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
