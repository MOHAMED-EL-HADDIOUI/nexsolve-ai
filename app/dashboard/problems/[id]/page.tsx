"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, ChevronRight, ChevronDown, Sparkles, Activity, MessageSquare, Layers, Folder, Calendar, Info, Clock, CheckCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";
import type { ProblemNode, NodeStatus } from "@/types";
import { CommentThread } from "@/components/comments";
import { AttachmentUploader, AttachmentList } from "@/components/attachments";
import { ShareExportButtons } from "@/components/share-export";
import { NodeStatusBadge, ProgressBar, ActivityTimeline } from "@/components/progress";
import { PresenceAvatars } from "@/components/realtime";
import { useRealtimeNodes } from "@/lib/hooks/use-realtime-nodes";
import { calculateProgress } from "@/lib/progress";

interface Problem {
  id: string;
  title: string;
  description: string;
  status: string;
  shareToken?: string | null;
  isPublic?: boolean;
  treeData: ProblemNode;
  solutions: Array<{
    id: string;
    nodeId: string;
    content: string;
    version: number;
  }>;
}

export default function ProblemWorkspacePage() {
  const params = useParams();
  const { toast } = useToast();
  const [problem, setProblem] = useState<Problem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState<ProblemNode | null>(null);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [generatingSolution, setGeneratingSolution] = useState(false);
  const [showActivity, setShowActivity] = useState(false);

  const fetchProblem = useCallback(async () => {
    try {
      const response = await fetch(`/api/problems/${params.id}`);
      if (!response.ok) throw new Error("Failed to fetch problem");
      const data = await response.json();
      setProblem(data);
      setExpandedNodes(new Set([data.treeData.id]));
    } catch {
      toast({ title: "Error", description: "Failed to load problem", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [params.id, toast]);

  useEffect(() => {
    fetchProblem();
  }, [fetchProblem]);

  const toggleNode = (nodeId: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      next.has(nodeId) ? next.delete(nodeId) : next.add(nodeId);
      return next;
    });
  };

  const generateSolution = async (node: ProblemNode) => {
    setGeneratingSolution(true);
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
      toast({ title: "Success", description: "Solution generated successfully" });
      fetchProblem();
    } catch {
      toast({ title: "Error", description: "Failed to generate solution", variant: "destructive" });
    } finally {
      setGeneratingSolution(false);
    }
  };

  // Receive real-time node status updates from other collaborators
  useRealtimeNodes(String(params.id), {
    onNodeStatusChanged: ({ nodeId, status }) => {
      handleNodeStatusChange(nodeId, status);
    },
    onSolutionReady: () => {
      fetchProblem();
    },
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
          className={`flex items-start gap-2.5 p-3 rounded-xl border transition-all duration-200 cursor-pointer ${
            isSelected
              ? "bg-primary/10 border-primary/50 shadow-sm"
              : "border-transparent bg-transparent hover:bg-muted/40"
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
              onClick={(e) => { e.stopPropagation(); toggleNode(node.id); }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  e.stopPropagation();
                  toggleNode(node.id);
                }
              }}
              className="mt-0.5 shrink-0 text-muted-foreground hover:text-foreground cursor-pointer focus:outline-none"
              aria-label={isExpanded ? `Collapse ${node.title}` : `Expand ${node.title}`}
              aria-expanded={isExpanded}
            >
              {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
          ) : (
            <div className="w-4 shrink-0" />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap justify-between">
              <h4 className="font-bold text-xs truncate font-mono">{node.title}</h4>
              <div onClick={(e) => e.stopPropagation()}>
                <NodeStatusBadge
                  problemId={problem!.id}
                  nodeId={node.id}
                  status={node.status}
                  onStatusChange={handleNodeStatusChange}
                />
              </div>
            </div>
            <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5 font-medium">{node.description}</p>
            {solution && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-500 font-mono mt-1">
                <Sparkles className="h-3 w-3 shrink-0" />
                Solution generated
              </span>
            )}
          </div>
        </div>

        {isExpanded && hasChildren && (
          <div className="space-y-1 border-l border-border/40 ml-2.5">
            {node.children!.map((child) => renderNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <p className="text-sm font-semibold font-mono text-muted-foreground">Workspace problem not found</p>
      </div>
    );
  }

  const progress = calculateProgress(problem.treeData);
  const currentSolution = selectedNode
    ? problem.solutions.find((s) => s.nodeId === selectedNode.id)
    : null;

  return (
    <div className="min-h-screen md:h-screen flex flex-col md:flex-row overflow-hidden bg-background">
      {/* ── Left Sidebar (Tree Node Navigator) ── */}
      <div className="w-full md:w-85 border-b md:border-r border-border/40 bg-card/45 backdrop-blur-sm overflow-auto p-5 flex flex-col gap-6 shrink-0 max-h-[40vh] md:max-h-full">
        <div>
          <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase font-mono tracking-wider mb-2.5">
            <Folder className="h-4 w-4" />
            Active Workspace
          </div>
          <h2 className="text-lg font-bold font-mono tracking-tight text-foreground line-clamp-1">{problem.title}</h2>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">{problem.description}</p>
          
          <div className="flex items-center gap-2 flex-wrap pt-4">
            <ShareExportButtons
              problemId={problem.id}
              problemTitle={problem.title}
              shareToken={problem.shareToken}
              isPublic={problem.isPublic}
            />
            <PresenceAvatars problemId={problem.id} />
          </div>
        </div>

        {/* Progress Metrics bar */}
        <div className="bg-card/60 border border-border/40 rounded-2xl p-4.5 shadow-sm">
          <ProgressBar metrics={progress} />
        </div>

        {/* Node Explorer Tree */}
        <div className="space-y-1 flex-1 py-1 overflow-y-auto">
          <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground/60 mb-2 font-mono">Problem Decomposition tree</p>
          {renderNode(problem.treeData)}
        </div>

        {/* AI workspace subpages triggers */}
        <div className="flex flex-col gap-1 border-t border-border/40 pt-4">
          <Link href={`/dashboard/problems/${problem.id}/chat`}>
            <Button variant="ghost" size="sm" className="w-full justify-start gap-2.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/50 cursor-pointer h-9 font-mono">
              <MessageSquare className="h-4 w-4 shrink-0" />
              AI Chat Assistant
            </Button>
          </Link>
          <Link href={`/dashboard/problems/${problem.id}/compare`}>
            <Button variant="ghost" size="sm" className="w-full justify-start gap-2.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/50 cursor-pointer h-9 font-mono">
              <Layers className="h-4 w-4 shrink-0" />
              Compare Solutions
            </Button>
          </Link>
        </div>

        {/* Activity log timeline toggle */}
        <div className="border-t border-border/40 pt-4">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/50 cursor-pointer h-9 font-mono"
            onClick={() => setShowActivity((v) => !v)}
          >
            <Activity className="h-4 w-4 shrink-0" />
            {showActivity ? "Hide" : "Show"} Timeline Log
          </Button>

          {showActivity && (
            <div className="border border-border/40 bg-card rounded-xl p-3.5 mt-3 max-h-48 overflow-y-auto">
              <ActivityTimeline problemId={problem.id} />
            </div>
          )}
        </div>
      </div>

      {/* ── Right Column (Solution Action panel & details) ── */}
      <div className="flex-1 overflow-auto p-6 lg:p-8 bg-muted/20 dark:bg-muted/5">
        {selectedNode ? (
          <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
            {/* Title Section */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border/40 pb-5.5">
              <div className="space-y-1 flex-1">
                <span className="text-[10px] font-bold tracking-wider uppercase text-primary font-mono bg-primary/10 px-2.5 py-1 rounded">Selected Node</span>
                <h3 className="text-xl font-bold font-mono tracking-tight pt-2">{selectedNode.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{selectedNode.description}</p>
              </div>
              <div className="shrink-0">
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
            </div>

            {/* Generated Solutions container */}
            {currentSolution ? (
              <Card className="bg-card/60 backdrop-blur-sm border border-border/40 overflow-hidden shadow-sm relative">
                <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-indigo-500 to-indigo-600" />
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-bold font-mono flex items-center gap-2">
                    <Sparkles className="h-4.5 w-4.5 text-primary animate-pulse" />
                    AI Action Plan (Version v{currentSolution.version})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 pt-2">
                  <div className="prose dark:prose-invert max-w-none text-sm leading-relaxed border border-border/20 bg-background/60 p-5 rounded-2xl">
                    <ReactMarkdown>{currentSolution.content}</ReactMarkdown>
                  </div>
                  <div className="pt-2">
                    <Button
                      onClick={() => generateSolution(selectedNode)}
                      disabled={generatingSolution}
                      variant="outline"
                      className="h-10 px-5 font-semibold text-xs border-border/80 hover:border-primary/45 cursor-pointer"
                    >
                      {generatingSolution ? (
                        <span className="flex items-center gap-1.5"><Loader2 className="h-4 w-4 animate-spin text-primary" /> Regenerating plan...</span>
                      ) : (
                        "Request Solution Regeneration"
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="bg-card/60 backdrop-blur-sm border border-border/40 shadow-sm relative">
                <CardContent className="pt-12 pb-12">
                  <div className="text-center max-w-md mx-auto space-y-4">
                    <div className="h-14 w-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto border border-primary/5">
                      <Sparkles className="h-7 w-7 text-primary animate-pulse" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold font-mono">No AI Solution Generated</h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Fetch context from models (Claude/GPT/Gemini) to output structured action steps.
                      </p>
                    </div>
                    <div className="pt-2">
                      <Button
                        onClick={() => generateSolution(selectedNode)}
                        disabled={generatingSolution}
                        className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-semibold shadow-md hover:shadow-lg shadow-indigo-500/10 cursor-pointer h-10 px-6.5 text-xs"
                      >
                        {generatingSolution ? (
                          <span className="flex items-center gap-1.5"><Loader2 className="h-4 w-4 animate-spin text-white" /> Querying models...</span>
                        ) : (
                          <span className="flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5" /> Generate Node Solution</span>
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Discussions / Annotations Card */}
            <Card className="bg-card/60 backdrop-blur-sm border border-border/40 shadow-sm">
              <CardHeader className="pb-3 border-b border-border/20">
                <CardTitle className="text-sm font-bold font-mono">Workspace discussion logs</CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <CommentThread problemId={problem.id} nodeId={selectedNode.id} />
              </CardContent>
            </Card>

            {/* Attachments Section */}
            <Card className="bg-card/60 backdrop-blur-sm border border-border/40 shadow-sm">
              <CardHeader className="pb-3 border-b border-border/20">
                <CardTitle className="text-sm font-bold font-mono">Attachments & source files</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 pt-5">
                <AttachmentUploader
                  problemId={problem.id}
                  nodeId={selectedNode.id}
                  onUploadComplete={() => window.dispatchEvent(new CustomEvent("attachments-updated"))}
                />
                <AttachmentList problemId={problem.id} nodeId={selectedNode.id} />
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4 max-w-sm mx-auto select-none">
            <div className="p-4 bg-primary/10 rounded-2xl border border-primary/5">
              <Info className="h-8 w-8 text-primary" />
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-sm font-mono">No subnode selected</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Select any subnode on the left navigation tree to view, edit, generate plans, or attach files.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
