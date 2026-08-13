"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import {
  Loader2,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Activity,
  MessageSquare,
  Layers,
  Folder,
  Info,
  AlertCircle,
  FileText,
  RefreshCw,
  LayoutGrid,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import type { ProblemNode, NodeStatus, ProblemWorkspace } from "@/types";
import { CommentThread } from "@/components/comments";
import { AttachmentUploader, AttachmentList } from "@/components/attachments";
import { ShareExportButtons } from "@/components/share-export";
import { NodeStatusBadge, ProgressBar, ActivityTimeline } from "@/components/progress";
import { PresenceAvatars } from "@/components/realtime";
import { useRealtimeNodes } from "@/lib/hooks/use-realtime-nodes";
import { calculateProgress } from "@/lib/progress";

export default function ProblemWorkspacePage() {
  const params = useParams();
  const { toast } = useToast();
  const [problem, setProblem] = useState<ProblemWorkspace | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [errorDigest, setErrorDigest] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<ProblemNode | null>(null);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [generatingNodes, setGeneratingNodes] = useState<Set<string>>(new Set());
  const [showActivity, setShowActivity] = useState(false);

  const fetchProblem = useCallback(async () => {
    try {
      const response = await fetch(`/api/problems/${params.id}`);
      if (!response.ok) throw new Error("Failed to fetch problem");
      const data = await response.json();
      setProblem(data);
      setExpandedNodes(new Set([data.treeData.id]));
      setError(false);
      setErrorDigest(null);
    } catch {
      setError(true);
      setErrorDigest(`err-${Date.now()}`);
    } finally {
      setIsLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    fetchProblem();
  }, [fetchProblem]);

  const toggleNode = (nodeId: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  };

  const generateSolution = async (node: ProblemNode) => {
    setGeneratingNodes((prev) => new Set(prev).add(node.id));
    try {
      const response = await fetch(`/api/problems/${params.id}/solutions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nodeId: node.id,
          nodeDescription: `${node.title}\n\n${node.description}`,
        }),
      });
      if (!response.ok) throw new Error("Failed to generate solution");
      toast({ title: "Solution generated", description: "AI solution ready" });
      fetchProblem();
    } catch {
      toast({ title: "Error", description: "Failed to generate solution", variant: "destructive" });
    } finally {
      setGeneratingNodes((prev) => {
        const next = new Set(prev);
        next.delete(node.id);
        return next;
      });
    }
  };

  useRealtimeNodes(String(params.id), {
    onNodeStatusChanged: ({ nodeId, status }) => handleNodeStatusChange(nodeId, status),
    onSolutionReady: () => fetchProblem(),
  });

  const handleNodeStatusChange = (nodeId: string, newStatus: NodeStatus) => {
    setProblem((prev) => {
      if (!prev) return prev;
      const updateNode = (node: ProblemNode): ProblemNode => {
        if (node.id === nodeId) return { ...node, status: newStatus };
        if (!node.children) return node;
        return { ...node, children: node.children.map(updateNode) };
      };
      return { ...prev, treeData: updateNode(prev.treeData) };
    });
  };

  const renderNode = (node: ProblemNode, level: number = 0) => {
    const isExpanded = expandedNodes.has(node.id);
    const hasChildren = node.children && node.children.length > 0;
    const solution = problem?.solutions.find((s) => s.nodeId === node.id);
    const isSelected = selectedNode?.id === node.id;

    return (
      <div key={node.id} className="space-y-1 select-none">
        <div
          className={`flex items-start gap-2.5 p-3 rounded-lg border transition-all duration-150 cursor-pointer ${
            isSelected
              ? "bg-primary/10 border-primary/40 shadow-sm"
              : "border-transparent hover:bg-muted/30 hover:border-border/30"
          }`}
          style={{ marginLeft: `${level * 16}px` }}
          onClick={() => setSelectedNode(node)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setSelectedNode(node);
            }
          }}
          role="button"
          tabIndex={0}
          aria-label={`Select node: ${node.title}`}
        >
          {hasChildren ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleNode(node.id);
              }}
              className="mt-0.5 shrink-0 text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label={isExpanded ? `Collapse ${node.title}` : `Expand ${node.title}`}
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
            <div className="flex items-center gap-2 flex-wrap justify-between">
              <h4 className="font-semibold text-xs truncate">{node.title}</h4>
              <div onClick={(e) => e.stopPropagation()}>
                <NodeStatusBadge
                  problemId={problem!.id}
                  nodeId={node.id}
                  status={node.status}
                  onStatusChange={handleNodeStatusChange}
                />
              </div>
            </div>
            <p className="text-[11px] text-muted-foreground/70 line-clamp-1 mt-0.5">
              {node.description}
            </p>
            {solution && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-500 mt-1">
                <Sparkles className="h-3 w-3 shrink-0" /> Solution ready
              </span>
            )}
          </div>
        </div>
        {isExpanded && hasChildren && (
          <div className="space-y-1 border-l border-border/30 ml-3">
            {node.children!.map((child) => renderNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground/60" />
          <p className="text-sm text-muted-foreground/60">Loading workspace...</p>
        </div>
      </div>
    );
  }

  if (error || !problem) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
        <div className="max-w-md w-full space-y-5 text-center">
          <div className="p-4 rounded-2xl bg-destructive/10 mx-auto w-fit">
            <AlertCircle className="h-8 w-8 text-destructive" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold tracking-tight">Something went wrong</h2>
            <p className="text-sm text-muted-foreground/70">
              An error occurred while loading the problem workspace
            </p>
          </div>
          {errorDigest && (
            <div className="p-3 rounded-lg bg-muted/50 border border-border/30">
              <p className="text-xs text-muted-foreground font-mono">Error ID: {errorDigest}</p>
            </div>
          )}
          <div className="flex gap-3 justify-center">
            <Button
              onClick={fetchProblem}
              className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 shadow-md cursor-pointer"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Try again
            </Button>
            <Button
              variant="outline"
              onClick={() => (window.location.href = "/dashboard")}
              className="border-border/60 cursor-pointer"
            >
              <LayoutGrid className="mr-2 h-4 w-4" />
              Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const progress = calculateProgress(problem.treeData);
  const currentSolution = selectedNode
    ? problem.solutions.find((s) => s.nodeId === selectedNode.id)
    : null;

  return (
    <div className="min-h-screen md:h-screen flex flex-col md:flex-row overflow-hidden bg-background">
      {/* Left Sidebar */}
      <div className="w-full md:w-80 border-b md:border-r border-border/40 bg-card/30 backdrop-blur-sm overflow-auto p-4.5 flex flex-col gap-5 shrink-0 max-h-[40vh] md:max-h-full">
        <div>
          <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider mb-2">
            <Folder className="h-4 w-4" /> Workspace
          </div>
          <h2 className="text-lg font-bold tracking-tight line-clamp-1">{problem.title}</h2>
          <p className="text-xs text-muted-foreground/70 mt-1 line-clamp-2 leading-relaxed">
            {problem.description}
          </p>
          <div className="flex items-center gap-2 flex-wrap pt-3.5">
            <ShareExportButtons
              problemId={problem.id}
              problemTitle={problem.title}
              shareToken={problem.shareToken}
              isPublic={problem.isPublic}
            />
            <PresenceAvatars problemId={problem.id} />
          </div>
        </div>

        <div className="bg-card/40 border border-border/30 rounded-xl p-4 shadow-sm">
          <ProgressBar metrics={progress} />
        </div>

        <div className="space-y-1 flex-1 py-1 overflow-y-auto">
          <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground/50 mb-2">
            Decomposition Tree
          </p>
          {renderNode(problem.treeData)}
        </div>

        <div className="flex flex-col gap-1 border-t border-border/30 pt-3.5">
          <Link href={`/dashboard/problems/${problem.id}/chat`}>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start gap-2.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/30 cursor-pointer h-9"
            >
              <MessageSquare className="h-4 w-4 shrink-0" /> AI Chat
            </Button>
          </Link>
          <Link href={`/dashboard/problems/${problem.id}/compare`}>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start gap-2.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/30 cursor-pointer h-9"
            >
              <Layers className="h-4 w-4 shrink-0" /> Compare Solutions
            </Button>
          </Link>
        </div>

        <div className="border-t border-border/30 pt-3.5">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/30 cursor-pointer h-9"
            onClick={() => setShowActivity((v) => !v)}
          >
            <Activity className="h-4 w-4 shrink-0" />
            {showActivity ? "Hide" : "Show"} Activity
          </Button>
          {showActivity && (
            <div className="border border-border/30 bg-card/40 rounded-lg p-3 mt-3 max-h-44 overflow-y-auto">
              <ActivityTimeline problemId={problem.id} />
            </div>
          )}
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 overflow-auto p-5 lg:p-8 bg-muted/10">
        {selectedNode ? (
          <div className="max-w-4xl mx-auto space-y-5 animate-fade-in">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border/30 pb-5">
              <div className="space-y-1 flex-1">
                <span className="text-[10px] font-bold tracking-wider uppercase text-primary bg-primary/10 px-2.5 py-1 rounded">
                  Selected Node
                </span>
                <h3 className="text-xl font-bold tracking-tight pt-1.5">{selectedNode.title}</h3>
                <p className="text-sm text-muted-foreground/70 leading-relaxed">
                  {selectedNode.description}
                </p>
              </div>
              <NodeStatusBadge
                problemId={problem.id}
                nodeId={selectedNode.id}
                status={selectedNode.status}
                onStatusChange={(nodeId, newStatus) => {
                  handleNodeStatusChange(nodeId, newStatus);
                  setSelectedNode((prev) =>
                    prev?.id === nodeId ? { ...prev, status: newStatus } : prev
                  );
                }}
              />
            </div>

            {currentSolution ? (
              <Card className="border-border/40 bg-card/50 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-indigo-500 to-violet-500" />
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    Solution v{currentSolution.version}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5 pt-1">
                  <div className="prose prose-sm dark:prose-invert max-w-none border border-border/20 bg-background/50 p-5 rounded-xl">
                    <ReactMarkdown>{currentSolution.content}</ReactMarkdown>
                  </div>
                  <Button
                    onClick={() => generateSolution(selectedNode)}
                    disabled={generatingNodes.has(selectedNode.id)}
                    variant="outline"
                    size="sm"
                    className="border-border/60 hover:border-primary/30 cursor-pointer text-xs"
                  >
                    {generatingNodes.has(selectedNode.id) ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> Regenerating...
                      </>
                    ) : (
                      "Regenerate Solution"
                    )}
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-border/40 bg-card/50 shadow-sm">
                <CardContent className="py-12">
                  <div className="text-center max-w-sm mx-auto space-y-4">
                    <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto border border-primary/5">
                      <Sparkles className="h-6 w-6 text-primary" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-semibold text-sm">No solution yet</h4>
                      <p className="text-xs text-muted-foreground/70 leading-relaxed">
                        Generate an AI solution for this node.
                      </p>
                    </div>
                    <Button
                      onClick={() => generateSolution(selectedNode)}
                      disabled={generatingNodes.has(selectedNode.id)}
                      className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-semibold shadow-sm cursor-pointer h-9 text-xs gap-1.5"
                    >
                      {generatingNodes.has(selectedNode.id) ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3.5 w-3.5" /> Generate Solution
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="border-border/40 bg-card/50 shadow-sm">
              <CardHeader className="pb-3 border-b border-border/20">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-primary" /> Discussion
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <CommentThread problemId={problem.id} nodeId={selectedNode.id} />
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-card/50 shadow-sm">
              <CardHeader className="pb-3 border-b border-border/20">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" /> Attachments
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5 pt-4">
                <AttachmentUploader
                  problemId={problem.id}
                  nodeId={selectedNode.id}
                  onUploadComplete={() =>
                    window.dispatchEvent(new CustomEvent("attachments-updated"))
                  }
                />
                <AttachmentList problemId={problem.id} nodeId={selectedNode.id} />
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4 max-w-sm mx-auto select-none">
            <div className="p-3.5 bg-primary/10 rounded-xl border border-primary/5">
              <Info className="h-7 w-7 text-primary" />
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold text-sm">No node selected</h4>
              <p className="text-xs text-muted-foreground/70 leading-relaxed">
                Select a node from the decomposition tree to view its solutions, discussion, and
                attachments.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
