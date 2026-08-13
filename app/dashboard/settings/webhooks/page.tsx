import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { WebhooksPanel } from "@/components/integrations/webhooks-panel";
import { Webhook } from "lucide-react";

export default async function WebhooksPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/signin");

  const webhooks = await prisma.webhook.findMany({
    where: { userId: session.user.id },
    select: { id: true, url: true, events: true, active: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });

  const serialized = webhooks.map((w) => ({ ...w, createdAt: w.createdAt.toISOString() }));

  return (
    <div className="p-5 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-2.5">
        <div className="p-2 rounded-lg bg-primary/10">
          <Webhook className="h-5 w-5 text-primary" />
        </div>
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Webhooks</h1>
          <p className="text-sm text-muted-foreground/70">
            Receive real-time HTTP notifications for NexSolve AI events.
          </p>
        </div>
      </div>
      <WebhooksPanel initialWebhooks={serialized} />
    </div>
  );
}
