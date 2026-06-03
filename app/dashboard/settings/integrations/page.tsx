import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { IntegrationsPanel } from "@/components/integrations/integrations-panel";
import { Suspense } from "react";

export default async function IntegrationsPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/signin");

  const integrations = await prisma.integration.findMany({
    where: { userId: session.user.id },
    select: {
      id: true,
      provider: true,
      active: true,
      metadata: true,
      createdAt: true,
    },
  });

  const serialized = integrations.map((i) => ({
    ...i,
    provider: i.provider as string,
    metadata: i.metadata as Record<string, unknown>,
    createdAt: i.createdAt.toISOString(),
  }));

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Integrations</h1>
        <p className="text-muted-foreground">
          Connect NexSolve AI with your favorite tools
        </p>
      </div>
      <Suspense>
        <IntegrationsPanel initialIntegrations={serialized} />
      </Suspense>

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-1">Webhooks</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Receive HTTP POST notifications when events happen in NexSolve AI.{" "}
          <a href="/dashboard/settings/webhooks" className="text-primary underline">
            Manage webhooks
          </a>
        </p>
      </div>
    </div>
  );
}
