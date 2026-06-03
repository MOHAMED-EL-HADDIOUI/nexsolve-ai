"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Loader2, ChevronRight, ChevronDown, ExternalLink } from "lucide-react";
import ReactMarkdown from "react-markdown";
import Link from "next/link";

interface ProblemNode {
  id: string;
  title: string;
  description: string;
  children?: ProblemNode[];
}

interface Solution {
  id: string;
  nodeId: string;
  content: string;
  version: number;
  createdAt: string;
}

interface SharedProblem {
  id: string;
  title: string;
  description: string;
  status: string;
  treeData: ProblemNode;
  solutions: Solution[];
  createdAt: string;
  updatedAt: string;
  author: {
    name: string | null;
    image: string | null;
  };
}

export default function SharedProblemPage() {
  const params = useParams();
  const [problem, setProblem] = useState<SharedProblem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<ProblemNode | null>(null);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchSharedProblem();
  }, [params.token]);

  const fetchSharedProblem = async () => {
    try {
      const response = await fetch(`/api/share/${params.token}`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to load shared problem");
      }

      const data = await response.json();
      setProblem(data);
      setExpandedNodes(new Set([data.treeData.id]));
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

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
      <div key={node.id} className="space-y-2">
        <div
          className={`flex items-start gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${
            selectedNode?.id === node.id
              ? "bg-primary/10 border-primary"
              : "hover:bg-muted/50"
          }`}
          style={{ marginLeft: `${level * 24}px` }}
          onClick={() => setSelectedNode(node)}
        >
          {hasChildren && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleNode(node.id);
              }}
              className="mt-1"
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
          )}
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-sm">{node.title}</h4>
            <p className="text-xs text-muted-foreground line-clamp-2">
              {node.description}
            </p>
            {solution && (
              <Badge variant="secondary" className="mt-1 text-xs">
                Solution available
              </Badge>
            )}
          </div>
        </div>

        {isExpanded && hasChildren && (
          <div className="space-y-2">
            {node.children!.map((child) => renderNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error || !problem) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Problem Not Found</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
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
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold">NexSolve AI</h1>
              <Badge variant="outline">Shared Problem</Badge>
            </div>
            <Button asChild>
              <Link href="/auth/signup">
                Sign up free
                <ExternalLink className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Problem Tree */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <div className="space-y-2">
                  <CardTitle>{problem.title}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {problem.description}
                  </p>
                  <div className="flex items-center gap-2 pt-2">
                    <Avatar className="h-6 w-6">
                      <AvatarImage src={problem.author.image || undefined} />
                      <AvatarFallback>
                        {problem.author.name?.charAt(0) || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs text-muted-foreground">
                      by {problem.author.name || "Anonymous"}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {renderNode(problem.treeData)}
                  {problem.treeData.children?.map((child) => renderNode(child, 0))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Solution Display */}
          <div className="lg:col-span-2">
            {selectedNode ? (
              <Card>
                <CardHeader>
                  <CardTitle>{selectedNode.title}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {selectedNode.description}
                  </p>
                </CardHeader>
                <CardContent>
                  {currentSolution ? (
                    <div className="prose dark:prose-invert max-w-none">
                      <ReactMarkdown>{currentSolution.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">
                      No solution available for this node yet.
                    </p>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="py-12">
                  <p className="text-center text-muted-foreground">
                    Select a problem node to view its solution
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* CTA Footer */}
        <Card className="mt-8 bg-primary/5 border-primary/20">
          <CardContent className="py-8 text-center">
            <h3 className="text-xl font-bold mb-2">
              Want to solve your own complex problems?
            </h3>
            <p className="text-muted-foreground mb-4">
              Sign up for free and start breaking down problems with AI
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
