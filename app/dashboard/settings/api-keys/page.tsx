"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { Copy, Trash2, Plus, Key, Loader2, ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { formatDate } from "@/lib/utils";

const ALL_SCOPES = [
  "problems:read",
  "problems:write",
  "solutions:read",
  "solutions:write",
] as const;

interface ApiKey {
  id: string;
  name: string;
  keyPrefix: string;
  scopes: string[];
  lastUsedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export default function ApiKeysPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [blocked, setBlocked] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [selectedScopes, setSelectedScopes] = useState<string[]>(["problems:read"]);
  const [creating, setCreating] = useState(false);
  const [revealedKey, setRevealedKey] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/keys")
      .then((r) => {
        if (r.status === 403) { setBlocked(true); return null; }
        return r.json();
      })
      .then((data) => { if (data) setKeys(Array.isArray(data) ? data : []); })
      .catch(() => toast({ title: "Failed to load keys", variant: "destructive" }))
      .finally(() => setLoading(false));
  }, [toast]);

  const toggleScope = (scope: string) => {
    setSelectedScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]
    );
  };

  const handleCreate = async () => {
    if (!name.trim()) { toast({ title: "Name is required", variant: "destructive" }); return; }
    if (selectedScopes.length === 0) { toast({ title: "Select at least one scope", variant: "destructive" }); return; }
    setCreating(true);
    try {
      const res = await fetch("/api/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), scopes: selectedScopes }),
      });
      if (res.status === 403) { setBlocked(true); return; }
      if (!res.ok) { const e = await res.json(); throw new Error(e.error); }
      const data = await res.json();
      setRevealedKey(data.key);
      setKeys((prev) => [{ ...data, key: undefined }, ...prev]);
      setName("");
      setSelectedScopes(["problems:read"]);
      setShowForm(false);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed";
      toast({ title: message, variant: "destructive" });
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (id: string, keyName: string) => {
    try {
      const res = await fetch(`/api/keys/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to revoke");
      setKeys((prev) => prev.filter((k) => k.id !== id));
      toast({ title: `"${keyName}" revoked` });
    } catch {
      toast({ title: "Failed to revoke key", variant: "destructive" });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (blocked) {
    return (
      <div className="p-8 max-w-2xl mx-auto">
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <ShieldAlert className="h-12 w-12 text-muted-foreground" />
          <h2 className="text-xl font-semibold">Enterprise feature</h2>
          <p className="text-muted-foreground text-sm">
            API keys require an Enterprise subscription. Upgrade to get programmatic access to
            all your NexSolve AI data.
          </p>
          <Button onClick={() => router.push("/pricing")}>View Enterprise Plan</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-1">API Keys</h1>
          <p className="text-muted-foreground text-sm">
            Use these keys to authenticate with the NexSolve AI REST API.
          </p>
        </div>
        <Button size="sm" onClick={() => setShowForm((v) => !v)}>
          <Plus className="h-4 w-4 mr-1" />
          New Key
        </Button>
      </div>

      {/* Revealed key — one-time display */}
      {revealedKey && (
        <Card className="border-green-500 bg-green-50 dark:bg-green-950">
          <CardHeader className="pb-2">
            <CardTitle className="text-green-700 dark:text-green-300 text-base">
              Key created — save it now
            </CardTitle>
            <CardDescription>This key will not be shown again.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2">
              <code className="flex-1 break-all rounded bg-background px-3 py-2 text-sm font-mono">
                {revealedKey}
              </code>
              <Button
                variant="outline"
                size="icon"
                onClick={() => { navigator.clipboard.writeText(revealedKey); toast({ title: "Copied" }); }}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Pass it as <code className="bg-background px-1 rounded">Authorization: Bearer {revealedKey.slice(0, 12)}…</code>
            </p>
            <Button variant="ghost" size="sm" onClick={() => setRevealedKey(null)}>
              I've saved my key
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Create form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Create API Key</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Key name</label>
              <Input
                placeholder="e.g. Production integration"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Scopes</label>
              <div className="flex flex-wrap gap-2">
                {ALL_SCOPES.map((scope) => (
                  <button
                    key={scope}
                    type="button"
                    onClick={() => toggleScope(scope)}
                    className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                      selectedScopes.includes(scope)
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background border-border hover:border-primary/50"
                    }`}
                  >
                    {scope}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={handleCreate} disabled={creating}>
                {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Key"}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Key list */}
      {keys.length === 0 && !showForm ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <Key className="h-10 w-10 text-muted-foreground" />
          <p className="text-sm font-medium">No API keys yet</p>
          <p className="text-xs text-muted-foreground">Create a key to access the NexSolve AI REST API.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {keys.map((key) => (
            <Card key={key.id}>
              <CardContent className="pt-4 pb-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm">{key.name}</span>
                      <code className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded font-mono">
                        {key.keyPrefix}…
                      </code>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {key.scopes.map((s) => (
                        <Badge key={s} variant="outline" className="text-xs">{s}</Badge>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      Created {formatDate(new Date(key.createdAt))}
                      {key.lastUsedAt && ` · Last used ${formatDate(new Date(key.lastUsedAt))}`}
                      {key.expiresAt && ` · Expires ${formatDate(new Date(key.expiresAt))}`}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive shrink-0"
                    onClick={() => handleRevoke(key.id, key.name)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card className="bg-muted/50">
        <CardContent className="pt-4 pb-4">
          <p className="text-xs text-muted-foreground">
            Base URL: <code className="bg-background px-1 rounded">{process.env.NEXT_PUBLIC_APP_URL ?? "https://nexsolve.ai"}/api/v1</code>
            {" · "}
            <a href="/openapi.yaml" className="text-primary underline" target="_blank">
              OpenAPI spec
            </a>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
