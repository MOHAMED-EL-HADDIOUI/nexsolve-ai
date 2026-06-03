"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import {
  Loader2,
  Plus,
  Archive,
  Clock,
  CheckCircle2,
  Zap,
  MessageSquare,
  Search,
  ArrowRight,
  FolderOpen,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Problem {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "DRAFT", label: "Draft" },
  { value: "SOLVED", label: "Solved" },
  { value: "ARCHIVED", label: "Archived" },
];

const STATUS_STYLES: Record<string, string> = {
  SOLVED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-500/10",
  IN_PROGRESS: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-400 border-indigo-500/10",
  DRAFT: "bg-slate-100 text-slate-700 dark:bg-slate-800/40 dark:text-slate-300 border-border/20",
  ARCHIVED: "bg-amber-100 text-orange-800 dark:bg-amber-950/40 dark:text-amber-400 border-amber-500/10",
};

const STATUS_ICONS: Record<string, React.ElementType> = {
  SOLVED: CheckCircle2,
  IN_PROGRESS: Clock,
  DRAFT: Archive,
  ARCHIVED: Archive,
};

export default function ProblemsPage() {
  const { toast } = useToast();
  const [problems, setProblems] = useState<Problem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  const fetchProblems = useCallback(
    async (cursor?: string) => {
      const params = new URLSearchParams({ limit: "20" });
      if (statusFilter) params.set("status", statusFilter);
      if (cursor) params.set("cursor", cursor);

      try {
        const res = await fetch(`/api/problems?${params}`);
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        return data as { problems: Problem[]; nextCursor: string | null; hasMore: boolean };
      } catch {
        toast({ title: "Failed to load problems", variant: "destructive" });
        return null;
      }
    },
    [statusFilter, toast]
  );

  useEffect(() => {
    setIsLoading(true);
    fetchProblems().then((data) => {
      if (data) {
        setProblems(data.problems);
        setNextCursor(data.nextCursor);
        setHasMore(data.hasMore);
      }
      setIsLoading(false);
    });
  }, [fetchProblems]);

  const loadMore = async () => {
    if (!nextCursor) return;
    setIsLoadingMore(true);
    const data = await fetchProblems(nextCursor);
    if (data) {
      setProblems((prev) => [...prev, ...data.problems]);
      setNextCursor(data.nextCursor);
      setHasMore(data.hasMore);
    }
    setIsLoadingMore(false);
  };

  const filtered = search.trim()
    ? problems.filter(
        (p) =>
          p.title.toLowerCase().includes(search.toLowerCase()) ||
          p.description.toLowerCase().includes(search.toLowerCase())
      )
    : problems;

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-5xl mx-auto animate-fade-in">
      {/* ── Header ── */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-mono">Problem Workspaces</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage, filter, and track all your active problem tree structures.
          </p>
        </div>
        <Link href="/dashboard/new">
          <Button
            size="lg"
            className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white shadow-md hover:shadow-lg shadow-primary/10 transition-all cursor-pointer h-11"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Problem
          </Button>
        </Link>
      </div>

      {/* ── Search + Filter Filters ── */}
      <div className="flex flex-col sm:flex-row gap-4 bg-card/40 border border-border/40 p-4 rounded-2xl backdrop-blur-sm select-none">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search problem titles and summaries..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-border/60 bg-background/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap items-center">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold font-mono tracking-tight transition-all cursor-pointer border ${
                statusFilter === f.value
                  ? "bg-primary text-white border-primary/25 shadow-sm shadow-primary/10"
                  : "bg-card border-border/60 hover:border-primary/20 text-muted-foreground hover:text-foreground"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Problems Grid/List ── */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <Card className="border-dashed border-2 border-border/50 bg-card/20 py-20 text-center">
          <CardContent className="flex flex-col items-center gap-4">
            <div className="p-4 rounded-2xl bg-muted border border-border/20">
              <FolderOpen className="h-10 w-10 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <p className="font-bold text-sm">
                {search ? "No problems match your query" : "No problem workspaces defined"}
              </p>
              <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                {search ? "Try refining your search terms or filters above." : "Create your first resolution tree using Claude, GPT and Gemini."}
              </p>
            </div>
            {!search && (
              <Link href="/dashboard/new">
                <Button size="sm" className="cursor-pointer">
                  Create First Problem
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4.5 stagger-children">
          {filtered.map((problem) => {
            const StatusIcon = STATUS_ICONS[problem.status] ?? Archive;
            const statusStyle = STATUS_STYLES[problem.status] ?? STATUS_STYLES.DRAFT;
            return (
              <Link key={problem.id} href={`/dashboard/problems/${problem.id}`} className="block cursor-pointer group">
                <Card className="bg-card/60 backdrop-blur-sm border border-border/40 hover:border-primary/25 hover:shadow-md transition-all duration-300 relative overflow-hidden">
                  <div className="absolute left-0 inset-y-0 w-1 bg-border group-hover:bg-primary transition-colors" />
                  
                  <CardContent className="pt-5 pb-5 pl-6.5 pr-5 flex items-start gap-4 justify-between">
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="font-bold text-sm truncate font-mono group-hover:text-primary transition-colors">
                          {problem.title}
                        </h3>
                        <span
                          className={`shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border flex items-center gap-1 ${statusStyle}`}
                        >
                          <StatusIcon className="h-3 w-3 shrink-0" />
                          {problem.status.replace("_", " ")}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {problem.description}
                      </p>
                      <p className="text-[10px] text-muted-foreground/60 font-semibold font-mono uppercase tracking-wider pt-1">
                        Updated {formatDate(new Date(problem.updatedAt))}
                      </p>
                    </div>
                    
                    <ArrowRight className="h-4.5 w-4.5 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}

      {/* ── Pagination Loader ── */}
      {hasMore && !search && (
        <div className="flex justify-center pt-4">
          <Button variant="outline" onClick={loadMore} disabled={isLoadingMore} className="h-10 px-6 font-semibold border-border/80 hover:border-primary/40 cursor-pointer">
            {isLoadingMore ? (
              <span className="flex items-center gap-1.5"><Loader2 className="h-4 w-4 animate-spin text-primary" /> Loading...</span>
            ) : (
              "Load More Problems"
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
