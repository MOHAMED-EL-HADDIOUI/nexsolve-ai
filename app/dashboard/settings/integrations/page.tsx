import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { IntegrationsPanel } from "@/components/integrations/integrations-panel";
import { Suspense } from "react";
import { Link } from "lucide-react";

export default async function IntegrationsPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/signin");

  const integrations = await prisma.integration.findMany({
    where: { userId: session.user.id },
    select: { id: true, provider: true, active: true, metadata: true, createdAt: true },
  });

  const serialized = integrations.map((i) => ({
    ...i,
    provider: i.provider as string,
    metadata: i.metadata as Record<string, unknown>,
    createdAt: i.createdAt.toISOString(),
  }));

  return (
    <div className="p-5 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-2.5">
        <div className="p-2 rounded-lg bg-primary/10">
          <Link className="h-5 w-5 text-primary" />
        </div>
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Integrations</h1>
          <p className="text-sm text-muted-foreground/70">
            Connect NexSolve AI with your favorite tools
          </p>
        </div>
      </div>
      <Suspense>
        <IntegrationsPanel initialIntegrations={serialized} />
      </Suspense>
    </div>
  );
}
