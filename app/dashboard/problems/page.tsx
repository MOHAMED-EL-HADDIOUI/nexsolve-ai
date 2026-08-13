"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Plus, Search, ArrowRight, FolderOpen } from "lucide-react";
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
  { value: "", label: "All Problems" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "DRAFT", label: "Draft" },
  { value: "SOLVED", label: "Solved" },
  { value: "ARCHIVED", label: "Archived" },
];

const STATUS_STYLES: Record<string, { text: string; bg: string; dot: string }> = {
  SOLVED: {
    text: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-100/80 dark:bg-emerald-950/30 border-emerald-500/15",
    dot: "bg-emerald-500",
  },
  IN_PROGRESS: {
    text: "text-indigo-600 dark:text-indigo-400",
    bg: "bg-indigo-100/80 dark:bg-indigo-950/30 border-indigo-500/15",
    dot: "bg-indigo-500",
  },
  DRAFT: {
    text: "text-slate-600 dark:text-slate-300",
    bg: "bg-slate-100/80 dark:bg-slate-800/30 border-border/20",
    dot: "bg-slate-400",
  },
  ARCHIVED: {
    text: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-100/80 dark:bg-amber-950/30 border-amber-500/15",
    dot: "bg-amber-500",
  },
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
    <div className="p-5 sm:p-6 lg:p-8 space-y-6 max-w-5xl mx-auto animate-fade-in">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Problems</h1>
          <p className="text-sm text-muted-foreground/70 mt-1">
            Manage and track all your problem workspaces
          </p>
        </div>
        <Link href="/dashboard/new">
          <Button className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white shadow-md hover:shadow-lg shadow-indigo-500/10 transition-all cursor-pointer h-10 text-sm gap-1.5">
            <Plus className="h-4 w-4" />
            New Problem
          </Button>
        </Link>
      </div>

      {/* ── Search + Filters ── */}
      <div className="flex flex-col sm:flex-row gap-3 bg-card/30 border border-border/40 p-3.5 rounded-xl">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
          <input
            type="text"
            placeholder="Search problems..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-border/50 bg-background/60 text-sm focus:outline-none focus:ring-2 focus:ring-primary/15 transition-all placeholder:text-muted-foreground/40"
          />
        </div>
        <div className="flex gap-1 flex-wrap">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer border ${
                statusFilter === f.value
                  ? "bg-primary text-primary-foreground border-primary/20 shadow-sm"
                  : "bg-card border-border/50 text-muted-foreground/60 hover:text-foreground hover:border-primary/20"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Problems List ── */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground/60" />
            <p className="text-sm text-muted-foreground/60">Loading problems...</p>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <Card className="border-dashed border-2 border-border/40 bg-card/10 py-16 text-center">
          <CardContent className="flex flex-col items-center gap-4">
            <div className="p-3.5 rounded-2xl bg-muted/50 border border-border/20">
              <FolderOpen className="h-8 w-8 text-muted-foreground/40" />
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-sm">
                {search ? "No problems match your search" : "No problems yet"}
              </p>
              <p className="text-xs text-muted-foreground/60 max-w-xs mx-auto">
                {search
                  ? "Try different search terms or clear filters."
                  : "Create your first problem to get started with AI-powered decomposition."}
              </p>
            </div>
            {!search && (
              <Link href="/dashboard/new">
                <Button size="sm" className="cursor-pointer">
                  <Plus className="h-3.5 w-3.5 mr-1.5" />
                  Create First Problem
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3 stagger-children">
          {filtered.map((problem) => {
            const style = STATUS_STYLES[problem.status] ?? STATUS_STYLES.DRAFT;
            return (
              <Link
                key={problem.id}
                href={`/dashboard/problems/${problem.id}`}
                className="block cursor-pointer group"
              >
                <Card className="bg-card/50 border border-border/40 hover:border-primary/20 hover:shadow-sm transition-all duration-200 relative overflow-hidden press-lift">
                  <div className="absolute left-0 inset-y-0 w-0.5 bg-border/60 group-hover:bg-primary/60 transition-colors rounded-r" />
                  <CardContent className="p-4.5 sm:p-5 pl-5 sm:pl-5.5">
                    <div className="flex items-start gap-4 justify-between">
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h3 className="font-semibold text-sm truncate group-hover:text-primary transition-colors">
                            {problem.title}
                          </h3>
                          <span
                            className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${style.bg} ${style.text}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                            {problem.status.replace("_", " ")}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground/70 line-clamp-2 leading-relaxed">
                          {problem.description}
                        </p>
                        <p className="text-[10px] text-muted-foreground/40 font-mono pt-1">
                          Updated {formatDate(new Date(problem.updatedAt))}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-muted-foreground/60 group-hover:translate-x-0.5 transition-all shrink-0 mt-1.5" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}

      {/* ── Pagination ── */}
      {hasMore && !search && (
        <div className="flex justify-center pt-2">
          <Button
            variant="outline"
            onClick={loadMore}
            disabled={isLoadingMore}
            className="h-9 px-5 text-xs font-semibold border-border/60 hover:border-primary/30 cursor-pointer"
          >
            {isLoadingMore ? (
              <span className="flex items-center gap-1.5">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading...
              </span>
            ) : (
              "Load More"
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
