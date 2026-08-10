"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { Trash2, Plus, Copy } from "lucide-react";
import { z } from "zod";

const ALL_EVENTS = [
  "problem.created",
  "problem.solved",
  "solution.generated",
  "node.completed",
  "node.status_changed",
  "comment.added",
] as const;

interface Webhook {
  id: string;
  url: string;
  events: string[];
  active: boolean;
  createdAt?: string;
}

interface WebhooksPanelProps {
  initialWebhooks: Webhook[];
}

export function WebhooksPanel({ initialWebhooks }: WebhooksPanelProps) {
  const { toast } = useToast();
  const [webhooks, setWebhooks] = useState<Webhook[]>(initialWebhooks);
  const [url, setUrl] = useState("");
  const [selectedEvents, setSelectedEvents] = useState<string[]>(["problem.created"]);
  const [creating, setCreating] = useState(false);
  const [newSecret, setNewSecret] = useState<string | null>(null);

  const toggleEvent = (event: string) => {
    setSelectedEvents((prev) =>
      prev.includes(event) ? prev.filter((e) => e !== event) : [...prev, event]
    );
  };

  const handleCreate = async () => {
    const urlParse = z.string().url().safeParse(url);
    if (!urlParse.success) {
      toast({ title: "Invalid URL", variant: "destructive" });
      return;
    }
    if (selectedEvents.length === 0) {
      toast({ title: "Select at least one event", variant: "destructive" });
      return;
    }
    setCreating(true);
    try {
      const res = await fetch("/api/webhooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, events: selectedEvents }),
      });
      if (!res.ok) throw new Error("Failed to create");
      const data = await res.json();
      setNewSecret(data.secret);
      setWebhooks((prev) => [{ ...data, secret: undefined }, ...prev]);
      setUrl("");
      setSelectedEvents(["problem.created"]);
    } catch {
      toast({ title: "Failed to create webhook", variant: "destructive" });
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/webhooks/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setWebhooks((prev) => prev.filter((w) => w.id !== id));
      toast({ title: "Webhook deleted" });
    } catch {
      toast({ title: "Failed to delete webhook", variant: "destructive" });
    }
  };

  const handleToggle = async (webhook: Webhook) => {
    try {
      const res = await fetch(`/api/webhooks/${webhook.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !webhook.active }),
      });
      if (!res.ok) throw new Error("Failed to update");
      const updated = await res.json();
      setWebhooks((prev) => prev.map((w) => (w.id === webhook.id ? { ...w, active: updated.active } : w)));
    } catch {
      toast({ title: "Failed to update webhook", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      {newSecret && (
        <Card className="border-green-500 bg-green-50 dark:bg-green-950">
          <CardHeader>
            <CardTitle className="text-green-700 dark:text-green-300 text-base">
              Webhook created — save your secret
            </CardTitle>
            <CardDescription>
              This secret will not be shown again. Use it to verify incoming requests.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <code className="flex-1 rounded bg-background px-3 py-2 text-sm font-mono break-all">
                {newSecret}
              </code>
              <Button
                variant="outline"
                size="icon"
                aria-label="Copy Webhook Secret"
                onClick={() => {
                  navigator.clipboard.writeText(newSecret);
                  toast({ title: "Copied to clipboard" });
                }}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="mt-2"
              onClick={() => setNewSecret(null)}
            >
              I have saved the secret
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Webhook</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label htmlFor="webhook-url" className="text-sm font-medium mb-1 block">
              Endpoint URL
            </label>
            <Input
              id="webhook-url"
              name="webhookUrl"
              type="url"
              inputMode="url"
              autoComplete="off"
              placeholder="https://your-server.com/webhook…"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Events</label>
            <div className="flex flex-wrap gap-2">
              {ALL_EVENTS.map((event) => (
                <button
                  key={event}
                  type="button"
                  onClick={() => toggleEvent(event)}
                  className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                    selectedEvents.includes(event)
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background text-foreground border-border hover:border-primary"
                  }`}
                >
                  {event}
                </button>
              ))}
            </div>
          </div>
          <Button onClick={handleCreate} disabled={creating} size="sm">
            <Plus className="h-4 w-4 mr-1" />
            {creating ? "Creating…" : "Add Webhook"}
          </Button>
        </CardContent>
      </Card>

      {webhooks.length > 0 && (
        <div className="space-y-3">
          {webhooks.map((webhook) => (
            <Card key={webhook.id}>
              <CardContent className="pt-4 pb-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-mono truncate">{webhook.url}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {webhook.events.map((e) => (
                        <Badge key={e} variant="outline" className="text-xs">
                          {e}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleToggle(webhook)}
                      className={`text-xs px-2 py-1 rounded border ${
                        webhook.active
                          ? "text-green-600 border-green-300"
                          : "text-muted-foreground border-border"
                      }`}
                    >
                      {webhook.active ? "Active" : "Paused"}
                    </button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      aria-label="Delete Webhook"
                      onClick={() => handleDelete(webhook.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {webhooks.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-8">
          No webhooks configured yet.
        </p>
      )}
    </div>
  );
}
