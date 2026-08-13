"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { Copy, Trash2, Plus, Key, Loader2, ShieldAlert, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { formatDate } from "@/lib/utils";
import type { ApiKeyView } from "@/types";

const ALL_SCOPES = [
  "problems:read",
  "problems:write",
  "solutions:read",
  "solutions:write",
] as const;

export default function ApiKeysPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [keys, setKeys] = useState<ApiKeyView[]>([]);
  const [loading, setLoading] = useState(true);
  const [blocked, setBlocked] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [selectedScopes, setSelectedScopes] = useState<string[]>(["problems:read"]);
  const [creating, setCreating] = useState(false);
  const [revealedKey, setRevealedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/keys")
      .then((r) => {
        if (r.status === 403) {
          setBlocked(true);
          return null;
        }
        return r.json();
      })
      .then((data) => {
        if (data) setKeys(Array.isArray(data) ? data : []);
      })
      .catch(() => toast({ title: "Failed to load keys", variant: "destructive" }))
      .finally(() => setLoading(false));
  }, [toast]);

  const toggleScope = (scope: string) => {
    setSelectedScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]
    );
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      toast({ title: "Name is required", variant: "destructive" });
      return;
    }
    if (selectedScopes.length === 0) {
      toast({ title: "Select at least one scope", variant: "destructive" });
      return;
    }
    setCreating(true);
    try {
      const res = await fetch("/api/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), scopes: selectedScopes }),
      });
      if (res.status === 403) {
        setBlocked(true);
        return;
      }
      if (!res.ok) {
        const e = await res.json();
        throw new Error(e.error);
      }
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

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast({ title: "Copied to clipboard" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: "Failed to copy", variant: "destructive" });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground/60" />
      </div>
    );
  }

  if (blocked) {
    return (
      <div className="p-8 max-w-2xl mx-auto">
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <ShieldAlert className="h-10 w-10 text-muted-foreground/40" />
          <h2 className="text-lg font-bold">Enterprise feature</h2>
          <p className="text-sm text-muted-foreground/70 max-w-sm">
            API keys require an Enterprise subscription. Upgrade to get programmatic access.
          </p>
          <Button onClick={() => router.push("/pricing")}>View Enterprise Plan</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">API Keys</h1>
          <p className="text-sm text-muted-foreground/70">
            Authenticate with the NexSolve AI REST API
          </p>
        </div>
        <Button size="sm" onClick={() => setShowForm((v) => !v)} className="gap-1.5">
          <Plus className="h-4 w-4" />
          New Key
        </Button>
      </div>

      {/* Revealed key */}
      {revealedKey && (
        <Card className="border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-emerald-700 dark:text-emerald-300 text-sm flex items-center gap-2">
              <Check className="h-4 w-4" />
              Key created — save it now
            </CardTitle>
            <CardDescription>This key won&apos;t be shown again.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2">
              <code className="flex-1 break-all rounded-lg bg-background/80 px-3 py-2.5 text-sm font-mono border border-border/30">
                {revealedKey}
              </code>
              <Button
                variant="outline"
                size="icon"
                className="shrink-0 h-9 w-9"
                onClick={() => copyToClipboard(revealedKey)}
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground/60">
              Pass as{" "}
              <code className="bg-background/60 px-1 py-0.5 rounded text-[10px] font-mono border border-border/20">
                Authorization: Bearer {revealedKey.slice(0, 12)}…
              </code>
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setRevealedKey(null)}
              className="text-xs h-8"
            >
              I&apos;ve saved my key
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Create form */}
      {showForm && (
        <Card className="border-border/40 bg-card/50 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Create API Key</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold">Key name</label>
              <Input
                placeholder="e.g. Production integration"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-10 border-border/60 focus:border-primary"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold">Scopes</label>
              <div className="flex flex-wrap gap-2">
                {ALL_SCOPES.map((scope) => (
                  <button
                    key={scope}
                    type="button"
                    onClick={() => toggleScope(scope)}
                    className={`rounded-full px-3 py-1 text-xs font-medium border transition-all cursor-pointer ${
                      selectedScopes.includes(scope)
                        ? "bg-primary text-primary-foreground border-primary shadow-sm"
                        : "bg-background border-border/50 hover:border-primary/30 text-muted-foreground/70"
                    }`}
                  >
                    {scope}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <Button size="sm" onClick={handleCreate} disabled={creating}>
                {creating ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                Create Key
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Key list */}
      {keys.length === 0 && !showForm ? (
        <div className="flex flex-col items-center gap-3 py-14 text-center">
          <Key className="h-8 w-8 text-muted-foreground/30" />
          <p className="text-sm font-medium">No API keys yet</p>
          <p className="text-xs text-muted-foreground/60">Create a key to access the REST API.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {keys.map((key) => (
            <Card key={key.id} className="border-border/40 bg-card/50 shadow-sm">
              <CardContent className="p-4.5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-medium text-sm">{key.name}</span>
                      <code className="text-[11px] text-muted-foreground/50 bg-muted/50 px-2 py-0.5 rounded font-mono border border-border/20">
                        {key.keyPrefix}…
                      </code>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {key.scopes.map((s) => (
                        <Badge
                          key={s}
                          variant="outline"
                          className="text-[10px] font-mono border-border/30"
                        >
                          {s}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-[11px] text-muted-foreground/50 mt-2">
                      Created {formatDate(new Date(key.createdAt))}
                      {key.lastUsedAt && ` · Used ${formatDate(new Date(key.lastUsedAt))}`}
                      {key.expiresAt && ` · Expires ${formatDate(new Date(key.expiresAt))}`}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive/60 hover:text-destructive shrink-0"
                    onClick={() => handleRevoke(key.id, key.name)}
                    aria-label={`Revoke ${key.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Base URL */}
      <Card className="bg-muted/20 border-border/30">
        <CardContent className="p-4">
          <p className="text-xs text-muted-foreground/60">
            Base URL:{" "}
            <code className="bg-background/60 px-1.5 py-0.5 rounded text-[11px] font-mono border border-border/20">
              {process.env.NEXT_PUBLIC_APP_URL ?? "https://nexsolve.ai"}/api/v1
            </code>
            {` · `}
            <a
              href="/openapi.yaml"
              className="text-primary hover:underline font-medium"
              target="_blank"
              rel="noopener noreferrer"
            >
              OpenAPI spec
            </a>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
