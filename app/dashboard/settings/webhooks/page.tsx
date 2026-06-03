import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { WebhooksPanel } from "@/components/integrations/webhooks-panel";

export default async function WebhooksPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/signin");

  const webhooks = await prisma.webhook.findMany({
    where: { userId: session.user.id },
    select: { id: true, url: true, events: true, active: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });

  const serialized = webhooks.map((w) => ({
    ...w,
    createdAt: w.createdAt.toISOString(),
  }));

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Webhooks</h1>
        <p className="text-muted-foreground">
          Receive real-time HTTP notifications for NexSolve AI events.
        </p>
      </div>
      <WebhooksPanel initialWebhooks={serialized} />
    </div>
  );
}
