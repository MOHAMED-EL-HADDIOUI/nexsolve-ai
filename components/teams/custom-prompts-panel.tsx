"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { Trash2, Plus, ChevronDown, ChevronUp } from "lucide-react";

type PromptCategory = "decompose" | "solution" | "chat" | "general";

interface CustomPrompt {
  id: string;
  name: string;
  description?: string | null;
  promptText: string;
  category: PromptCategory;
  createdAt: string;
}

interface CustomPromptsPanelProps {
  teamId: string;
  initialPrompts: CustomPrompt[];
  canWrite: boolean;
}

const CATEGORY_LABELS: Record<PromptCategory, string> = {
  decompose: "Decompose",
  solution: "Solution",
  chat: "Chat",
  general: "General",
};

export function CustomPromptsPanel({ teamId, initialPrompts, canWrite }: CustomPromptsPanelProps) {
  const { toast } = useToast();
  const [prompts, setPrompts] = useState<CustomPrompt[]>(initialPrompts);
  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    promptText: "",
    category: "general" as PromptCategory,
  });
  const [creating, setCreating] = useState(false);

  const handleCreate = async () => {
    if (!form.name.trim() || form.promptText.length < 10) {
      toast({ title: "Name and prompt text (min 10 chars) are required", variant: "destructive" });
      return;
    }
    setCreating(true);
    try {
      const res = await fetch(`/api/teams/${teamId}/prompts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed to create");
      const created = await res.json();
      setPrompts((prev) => [created, ...prev]);
      setForm({ name: "", description: "", promptText: "", category: "general" });
      setShowForm(false);
      toast({ title: "Prompt created" });
    } catch {
      toast({ title: "Failed to create prompt", variant: "destructive" });
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/teams/${teamId}/prompts/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setPrompts((prev) => prev.filter((p) => p.id !== id));
      toast({ title: "Prompt deleted" });
    } catch {
      toast({ title: "Failed to delete prompt", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold">Custom AI Prompts</h3>
          <p className="text-sm text-muted-foreground">
            Team-scoped prompts that override the default AI behavior
          </p>
        </div>
        {canWrite && (
          <Button size="sm" onClick={() => setShowForm((v) => !v)}>
            <Plus className="h-4 w-4 mr-1" />
            Add Prompt
          </Button>
        )}
      </div>

      {showForm && canWrite && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">New Custom Prompt</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              placeholder="Prompt name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
            <Input
              placeholder="Short description (optional)"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
            <div>
              <label className="text-sm font-medium mb-1 block">Category</label>
              <div className="flex gap-2">
                {(["decompose", "solution", "chat", "general"] as PromptCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, category: cat }))}
                    className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                      form.category === cat
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background border-border"
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              className="w-full rounded-md border bg-background px-3 py-2 text-sm font-mono min-h-[120px] resize-y"
              placeholder="Enter the system prompt text..."
              value={form.promptText}
              onChange={(e) => setForm((f) => ({ ...f, promptText: e.target.value }))}
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleCreate} disabled={creating}>
                {creating ? "Creating..." : "Create"}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {prompts.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-8">
          No custom prompts yet.
        </p>
      )}

      <div className="space-y-2">
        {prompts.map((prompt) => (
          <Card key={prompt.id}>
            <CardContent className="pt-4 pb-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{prompt.name}</span>
                    <Badge variant="outline" className="text-xs">
                      {CATEGORY_LABELS[prompt.category]}
                    </Badge>
                  </div>
                  {prompt.description && (
                    <p className="text-xs text-muted-foreground mt-0.5">{prompt.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => setExpandedId((id) => (id === prompt.id ? null : prompt.id))}
                  >
                    {expandedId === prompt.id ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </Button>
                  {canWrite && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive"
                      onClick={() => handleDelete(prompt.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
              {expandedId === prompt.id && (
                <pre className="mt-3 rounded bg-muted p-3 text-xs font-mono whitespace-pre-wrap overflow-auto max-h-48">
                  {prompt.promptText}
                </pre>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
