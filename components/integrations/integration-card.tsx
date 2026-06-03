"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";

interface Integration {
  id: string;
  provider: string;
  active: boolean;
  metadata: Record<string, unknown>;
  createdAt: string;
}

interface IntegrationCardProps {
  provider: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  integration?: Integration;
  onDisconnect: (id: string) => void;
}

export function IntegrationCard({
  provider,
  label,
  description,
  icon,
  integration,
  onDisconnect,
}: IntegrationCardProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleConnect = () => {
    window.location.href = `/api/integrations/connect/${provider.toLowerCase()}`;
  };

  const handleDisconnect = async () => {
    if (!integration) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/integrations/${integration.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to disconnect");
      onDisconnect(integration.id);
      toast({ title: `${label} disconnected` });
    } catch {
      toast({ title: "Error disconnecting", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const workspaceName =
    (integration?.metadata?.teamName as string) ??
    (integration?.metadata?.workspaceName as string) ??
    null;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border bg-background">
          {icon}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <CardTitle className="text-base">{label}</CardTitle>
            {integration?.active && (
              <Badge variant="default" className="text-xs">Connected</Badge>
            )}
          </div>
          <CardDescription className="text-xs mt-0.5">
            {workspaceName ? `Connected to ${workspaceName}` : description}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        {integration ? (
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Since {new Date(integration.createdAt).toLocaleDateString()}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDisconnect}
              disabled={loading}
            >
              Disconnect
            </Button>
          </div>
        ) : (
          <Button size="sm" onClick={handleConnect}>
            Connect
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
