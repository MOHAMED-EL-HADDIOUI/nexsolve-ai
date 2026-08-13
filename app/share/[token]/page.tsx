"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  ChevronRight,
  ChevronDown,
  ExternalLink,
  Brain,
  Sparkles,
  AlertCircle,
  Lock,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import Link from "next/link";
import type { ProblemNode, SharedProblem } from "@/types";

export default function SharedProblemPage() {
  const params = useParams();
  const [problem, setProblem] = useState<SharedProblem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<ProblemNode | null>(null);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

  const fetchSharedProblem = useCallback(async () => {
    try {
      const response = await fetch(`/api/share/${params.token}`);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to load shared problem");
      }
      const data = await response.json();
      setProblem(data);
      setExpandedNodes(new Set([data.treeData.id]));
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Failed to load shared problem");
    } finally {
      setIsLoading(false);
    }
  }, [params.token]);

  useEffect(() => {
    fetchSharedProblem();
  }, [fetchSharedProblem]);

  const toggleNode = (nodeId: string) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId);
    } else {
      newExpanded.add(nodeId);
    }
    setExpandedNodes(newExpanded);
  };

  const renderNode = (node: ProblemNode, level: number = 0) => {
    const isExpanded = expandedNodes.has(node.id);
    const hasChildren = node.children && node.children.length > 0;
    const solution = problem?.solutions.find((s) => s.nodeId === node.id);

    return (
      <div key={node.id} className="space-y-1.5">
        <div
          className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer transition-all duration-150 ${
            selectedNode?.id === node.id
              ? "bg-primary/10 border-primary/40 shadow-sm"
              : "bg-card/30 border-border/40 hover:bg-muted/30 hover:border-primary/20"
          }`}
          style={{ marginLeft: `${level * 20}px` }}
          onClick={() => setSelectedNode(node)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setSelectedNode(node);
            }
          }}
        >
          {hasChildren ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleNode(node.id);
              }}
              className="mt-0.5 shrink-0 text-muted-foreground hover:text-foreground cursor-pointer focus:outline-none"
              aria-label={isExpanded ? "Collapse" : "Expand"}
              aria-expanded={isExpanded}
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
          ) : (
            <div className="w-4 shrink-0" />
          )}
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-sm">{node.title}</h4>
            <p className="text-xs text-muted-foreground/70 line-clamp-2 mt-0.5">
              {node.description}
            </p>
            {solution && (
              <Badge variant="secondary" className="mt-1.5 text-[10px] font-mono">
                <Sparkles className="h-3 w-3 mr-1" /> Solution
              </Badge>
            )}
          </div>
        </div>
        {isExpanded && hasChildren && (
          <div className="space-y-1.5 border-l border-border/30 ml-3">
            {node.children!.map((child) => renderNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground/60" />
          <p className="text-sm text-muted-foreground/60">Loading shared problem...</p>
        </div>
      </div>
    );
  }

  if (error || !problem) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <Card className="max-w-md border-border/40 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-5 w-5 text-destructive" />
              <CardTitle>Problem Not Found</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground/70">
              {error || "This shared link is invalid or has been revoked."}
            </p>
            <Button asChild>
              <Link href="/">Go to Homepage</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentSolution = selectedNode
    ? problem.solutions.find((s) => s.nodeId === selectedNode.id)
    : null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 sm:px-6 py-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-2 group cursor-pointer">
                <div className="p-1.5 rounded-lg bg-primary/10">
                  <Brain className="h-5 w-5 text-primary" />
                </div>
                <span className="text-base font-bold tracking-tight">NexSolve AI</span>
              </Link>
              <Badge variant="outline" className="text-[10px] font-mono border-border/30">
                <Lock className="h-3 w-3 mr-1" /> Shared
              </Badge>
            </div>
            <Button asChild size="sm">
              <Link href="/auth/signup">
                Sign up free <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="container mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Tree Sidebar */}
          <div className="lg:col-span-1">
            <Card className="border-border/40 bg-card/50 shadow-sm">
              <CardHeader className="pb-3">
                <div className="space-y-2">
                  <CardTitle className="text-lg">{problem.title}</CardTitle>
                  <p className="text-sm text-muted-foreground/70 leading-relaxed">
                    {problem.description}
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <Avatar className="h-6 w-6">
                      <AvatarImage src={problem.author.image || undefined} />
                      <AvatarFallback className="text-[10px]">
                        {problem.author.name?.charAt(0) || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs text-muted-foreground/60">
                      by {problem.author.name || "Anonymous"}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-1.5">
                  {renderNode(problem.treeData)}
                  {problem.treeData.children?.map((child) => renderNode(child, 0))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Solution Panel */}
          <div className="lg:col-span-2">
            {selectedNode ? (
              <Card className="border-border/40 bg-card/50 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">{selectedNode.title}</CardTitle>
                  <p className="text-sm text-muted-foreground/70 leading-relaxed">
                    {selectedNode.description}
                  </p>
                </CardHeader>
                <CardContent>
                  {currentSolution ? (
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      <ReactMarkdown>{currentSolution.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center space-y-3">
                      <Sparkles className="h-8 w-8 text-muted-foreground/30" />
                      <p className="text-sm text-muted-foreground/60">
                        No solution available for this node yet.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card className="border-border/40 bg-card/50 shadow-sm">
                <CardContent className="py-16 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <Lock className="h-8 w-8 text-muted-foreground/30" />
                    <p className="text-sm text-muted-foreground/60">
                      Select a problem node to view its solution
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* CTA Footer */}
        <Card className="mt-8 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20 shadow-sm">
          <CardContent className="py-8 text-center">
            <h3 className="text-xl font-bold mb-2">Want to solve your own complex problems?</h3>
            <p className="text-sm text-muted-foreground/70 mb-5">
              Sign up for free and start breaking down problems with AI.
            </p>
            <Button size="lg" asChild>
              <Link href="/auth/signup">Get Started Free</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
