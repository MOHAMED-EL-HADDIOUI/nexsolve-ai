import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AiSettingsForm } from "@/components/ai-settings-form";
import Link from "next/link";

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
        customApiKey: true, // Will be masked in the component
        customApiUrl: true,
        customApiModel: true,
        customInputCostPerM: true,
        customOutputCostPerM: true,
      },
    }),
  ]);

  // Mask the API key before sending to client
  const maskedUser = user ? {
    ...user,
    customApiKey: user.customApiKey ? "••••••••••••••••" : null,
  } : null;

  const tier = subscription?.tier || "FREE";
  const status = subscription?.status || "ACTIVE";

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Settings</h1>
        <p className="text-muted-foreground">Manage your account and subscription</p>
      </div>

      {/* Profile Section */}
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Your account information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Name</label>
            <p className="text-muted-foreground">{session.user.name || "Not set"}</p>
          </div>
          <div>
            <label className="text-sm font-medium">Email</label>
            <p className="text-muted-foreground">{session.user.email}</p>
          </div>
        </CardContent>
      </Card>

      {/* AI Settings Section */}
      <AiSettingsForm initialData={maskedUser} />

      {/* Subscription Section */}
      <Card>
        <CardHeader>
          <CardTitle>Subscription</CardTitle>
          <CardDescription>Manage your subscription plan</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg font-semibold">{tier} Plan</span>
                <Badge variant={status === "ACTIVE" ? "default" : "secondary"}>{status}</Badge>
              </div>
              {tier === "FREE" && (
                <p className="text-sm text-muted-foreground">3 problems per month</p>
              )}
              {tier === "PRO" && (
                <p className="text-sm text-muted-foreground">$19/month - Unlimited problems</p>
              )}
              {tier === "ENTERPRISE" && (
                <p className="text-sm text-muted-foreground">
                  $99/month - Team features included
                </p>
              )}
            </div>
            <div className="flex gap-2">
              {tier === "FREE" && (
                <Link href="/pricing">
                  <Button>Upgrade Plan</Button>
                </Link>
              )}
              {(tier === "PRO" || tier === "ENTERPRISE") && subscription?.stripeCustomerId && (
                <form action="/api/stripe/portal" method="POST">
                  <Button type="submit" variant="outline">
                    Manage Subscription
                  </Button>
                </form>
              )}
            </div>
          </div>

          {subscription?.currentPeriodEnd && (
            <div className="text-sm text-muted-foreground">
              {subscription.cancelAtPeriodEnd ? (
                <p>Your subscription will end on {new Date(subscription.currentPeriodEnd).toLocaleDateString()}</p>
              ) : (
                <p>Next billing date: {new Date(subscription.currentPeriodEnd).toLocaleDateString()}</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Usage Section */}
      <Card>
        <CardHeader>
          <CardTitle>Usage</CardTitle>
          <CardDescription>Your current usage statistics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Problems this month</span>
                <span className="text-sm text-muted-foreground">
                  {tier === "FREE" ? "X / 3" : "Unlimited"}
                </span>
              </div>
              {tier === "FREE" && (
                <div className="w-full bg-muted rounded-full h-2">
                  <div className="bg-primary h-2 rounded-full" style={{ width: "33%" }} />
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-destructive">
        <CardHeader>
          <CardTitle className="text-destructive">Danger Zone</CardTitle>
          <CardDescription>Irreversible actions</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" disabled>
            Delete Account
          </Button>
          <p className="text-xs text-muted-foreground mt-2">
            Contact support to delete your account
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
