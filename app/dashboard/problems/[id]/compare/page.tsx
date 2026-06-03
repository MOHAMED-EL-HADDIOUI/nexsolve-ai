"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Loader2, CheckCircle2, XCircle, ListChecks, Sparkles, Star } from "lucide-react";
import type { ProblemNode } from "@/types";

interface SolutionVariant {
  id?: string;
  approach: string;
  content: {
    title: string;
    summary: string;
    pros: string[];
    cons: string[];
    steps: string[];
  };
  selectedAt?: string | null;
}

interface NodeOption {
  id: string;
  title: string;
  description: string;
  depth: number;
}

function flattenNodes(node: ProblemNode, depth = 0): NodeOption[] {
  const result: NodeOption[] = [{ id: node.id, title: node.title, description: node.description, depth }];
  if (node.children) {
    for (const child of node.children) result.push(...flattenNodes(child, depth + 1));
  }
  return result;
}

export default function ComparePage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const problemId = params.id as string;

  const [problemTitle, setProblemTitle] = useState("");
  const [nodeOptions, setNodeOptions] = useState<NodeOption[]>([]);
  const [selectedNode, setSelectedNode] = useState<NodeOption | null>(null);
  const [count, setCount] = useState(3);
  const [variants, setVariants] = useState<SolutionVariant[]>([]);
  const [generating, setGenerating] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    async function loadProblem() {
      try {
        const res = await fetch(`/api/problems/${problemId}`);
        if (!res.ok) { if (res.status === 403) setBlocked(true); return; }
        const data = await res.json();
        setProblemTitle(data.title);
        const nodes = flattenNodes(data.treeData);
        setNodeOptions(nodes);
        setSelectedNode(nodes[0] ?? null);
      } catch {
        toast({ title: "Failed to load problem", variant: "destructive" });
      }
    }
    loadProblem();
  }, [problemId, toast]);

  const handleGenerate = async () => {
    if (!selectedNode) return;
    setGenerating(true);
    setVariants([]);
    setSelectedIdx(null);
    try {
      const res = await fetch(`/api/problems/${problemId}/compare`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nodeId: selectedNode.id,
          nodeDescription: `${selectedNode.title}\n\n${selectedNode.description}`,
          count,
        }),
      });
      if (res.status === 403) { setBlocked(true); return; }
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Failed");
      }
      const data = await res.json();
      setVariants(data.variants ?? []);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to generate";
      toast({ title: message, variant: "destructive" });
    } finally {
      setGenerating(false);
    }
  };

  const handleSelect = async (idx: number) => {
    setSelectedIdx(idx);
    toast({ title: `Approach "${variants[idx].content.title}" selected` });
    // In a full implementation, PATCH to mark the variant as selected
  };

  if (blocked) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-20 gap-4">
        <Sparkles className="h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Pro feature</h2>
        <p className="text-muted-foreground text-sm">Solution comparison requires a Pro or Enterprise subscription.</p>
        <Button onClick={() => router.push("/pricing")}>Upgrade to Pro</Button>
        <Button variant="ghost" onClick={() => router.back()}>Go back</Button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-xl font-bold">Compare Solutions</h1>
          <p className="text-xs text-muted-foreground">{problemTitle}</p>
        </div>
      </div>

      {/* Controls */}
      <Card>
        <CardContent className="pt-4 pb-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-52">
              <label className="text-sm font-medium mb-1 block">Problem node</label>
              <Select
                value={selectedNode?.id ?? ""}
                onValueChange={(v) => setSelectedNode(nodeOptions.find((n) => n.id === v) ?? null)}
              >
                <SelectTrigger className="text-sm">
                  <SelectValue placeholder="Select a node" />
                </SelectTrigger>
                <SelectContent>
                  {nodeOptions.map((n) => (
                    <SelectItem key={n.id} value={n.id}>
                      {"  ".repeat(n.depth)}{n.depth > 0 ? "↳ " : ""}{n.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Approaches</label>
              <Select value={String(count)} onValueChange={(v) => setCount(Number(v))}>
                <SelectTrigger className="w-24 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[2, 3, 4, 5].map((n) => (
                    <SelectItem key={n} value={String(n)}>{n}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleGenerate} disabled={generating || !selectedNode}>
              {generating ? (
                <><Loader2 className="h-4 w-4 animate-spin mr-2" />Generating…</>
              ) : (
                <><Sparkles className="h-4 w-4 mr-2" />Generate {count} Approaches</>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Loading skeletons */}
      {generating && (
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
          {Array.from({ length: count }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 w-3/4 rounded bg-muted" />
                <div className="h-3 w-full rounded bg-muted mt-2" />
              </CardHeader>
              <CardContent className="space-y-2">
                {[1, 2, 3].map((j) => <div key={j} className="h-3 w-5/6 rounded bg-muted" />)}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Results */}
      {!generating && variants.length > 0 && (
        <>
          <p className="text-sm text-muted-foreground">
            {variants.length} approaches generated for <strong>{selectedNode?.title}</strong>.
            Click a card to select the preferred approach.
          </p>
          <div
            className="grid gap-4"
            style={{ gridTemplateColumns: `repeat(auto-fit, minmax(280px, 1fr))` }}
          >
            {variants.map((v, i) => {
              const isSelected = selectedIdx === i;
              return (
                <Card
                  key={i}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    isSelected ? "border-primary ring-2 ring-primary/30" : "hover:border-primary/50"
                  }`}
                  onClick={() => handleSelect(i)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base leading-tight">
                        {v.content.title || `Approach ${i + 1}`}
                      </CardTitle>
                      {isSelected && (
                        <Star className="h-4 w-4 text-yellow-500 shrink-0 fill-yellow-500" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {v.content.summary}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Pros */}
                    {v.content.pros.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-green-600 dark:text-green-400 flex items-center gap-1 mb-1">
                          <CheckCircle2 className="h-3 w-3" /> Pros
                        </p>
                        <ul className="space-y-0.5">
                          {v.content.pros.map((pro, j) => (
                            <li key={j} className="text-xs text-muted-foreground flex items-start gap-1">
                              <span className="text-green-500 mt-0.5">+</span> {pro}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {/* Cons */}
                    {v.content.cons.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-red-500 flex items-center gap-1 mb-1">
                          <XCircle className="h-3 w-3" /> Cons
                        </p>
                        <ul className="space-y-0.5">
                          {v.content.cons.map((con, j) => (
                            <li key={j} className="text-xs text-muted-foreground flex items-start gap-1">
                              <span className="text-red-400 mt-0.5">−</span> {con}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {/* Steps */}
                    {v.content.steps.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold flex items-center gap-1 mb-1">
                          <ListChecks className="h-3 w-3" /> Steps
                        </p>
                        <ol className="space-y-0.5">
                          {v.content.steps.map((step, j) => (
                            <li key={j} className="text-xs text-muted-foreground">
                              <span className="font-medium mr-1">{j + 1}.</span>{step}
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                    <Badge
                      variant={isSelected ? "default" : "outline"}
                      className="w-full justify-center mt-2"
                    >
                      {isSelected ? "Selected" : "Click to select"}
                    </Badge>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {!generating && variants.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
          <Sparkles className="h-10 w-10 text-muted-foreground" />
          <p className="text-sm font-medium">Generate solution approaches</p>
          <p className="text-xs text-muted-foreground max-w-sm">
            Select a problem node above and click Generate to see multiple AI-powered approaches side by side.
          </p>
        </div>
      )}
    </div>
  );
}
