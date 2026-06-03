import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Clock,
  CheckCircle2,
  Archive,
  TrendingUp,
  MessageSquare,
  Zap,
  ArrowRight,
  FileText,
  LayoutGrid,
  BarChart3,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { calculateProgress } from "@/lib/progress";
import type { ProblemNode } from "@/types";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = session!.user.id;

  const currentMonth = new Date();
  currentMonth.setDate(1);
  currentMonth.setHours(0, 0, 0, 0);

  const [problems, subscription, problemsThisMonth, recentActivity] =
    await Promise.all([
      prisma.problem.findMany({
        where: { userId },
        orderBy: { updatedAt: "desc" },
        take: 8,
        select: {
          id: true,
          title: true,
          description: true,
          status: true,
          treeData: true,
          createdAt: true,
          updatedAt: true,
          _count: { select: { solutions: true, comments: true } },
        },
      }),
      prisma.subscription.findFirst({
        where: { userId },
        select: { tier: true, status: true },
      }),
      prisma.problem.count({
        where: { userId, createdAt: { gte: currentMonth } },
      }),
      prisma.activityLog.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          type: true,
          metadata: true,
          createdAt: true,
          problem: { select: { id: true, title: true } },
        },
      }),
    ]);

  const tier = subscription?.tier ?? "FREE";

  const stats = {
    total: problems.length,
    inProgress: problems.filter((p) => p.status === "IN_PROGRESS").length,
    solved: problems.filter((p) => p.status === "SOLVED").length,
    draft: problems.filter((p) => p.status === "DRAFT").length,
  };

  const problemsWithProgress = problems.map((p) => {
    try {
      const progress = calculateProgress(
        p.treeData as unknown as ProblemNode
      );
      return { ...p, progress };
    } catch {
      return { ...p, progress: null };
    }
  });

  const STATUS_STYLES: Record<string, { bg: string; text: string }> = {
    SOLVED: {
      bg: "bg-emerald-100 dark:bg-emerald-950/40 border-emerald-500/10",
      text: "text-emerald-700 dark:text-emerald-400",
    },
    IN_PROGRESS: {
      bg: "bg-indigo-100 dark:bg-indigo-950/40 border-indigo-500/10",
      text: "text-indigo-700 dark:text-indigo-400",
    },
    DRAFT: {
      bg: "bg-slate-100 dark:bg-slate-800/40 border-border/20",
      text: "text-slate-600 dark:text-slate-300",
    },
    ARCHIVED: {
      bg: "bg-amber-100 dark:bg-amber-950/40 border-amber-500/10",
      text: "text-amber-700 dark:text-amber-400",
    },
  };

  const STAT_CARDS = [
    {
      label: "Total Problems",
      value: stats.total,
      icon: LayoutGrid,
      gradient: "from-indigo-500 to-violet-500",
      bgGlow: "bg-indigo-500/10",
    },
    {
      label: "In Progress",
      value: stats.inProgress,
      icon: Clock,
      gradient: "from-blue-500 to-cyan-500",
      bgGlow: "bg-blue-500/10",
    },
    {
      label: "Solved",
      value: stats.solved,
      icon: CheckCircle2,
      gradient: "from-emerald-500 to-teal-500",
      bgGlow: "bg-emerald-500/10",
    },
    {
      label: "Drafts",
      value: stats.draft,
      icon: FileText,
      gradient: "from-amber-500 to-orange-500",
      bgGlow: "bg-amber-500/10",
    },
  ];

  const ACTIVITY_LABELS: Record<string, string> = {
    status_changed: "Status changed",
    solution_generated: "Solution generated",
    comment_added: "Comment added",
    node_completed: "Node completed",
  };

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto animate-fade-in">
      {/* ── Header ── */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-mono">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Welcome back, {session?.user?.name?.split(" ")[0] ?? "there"}!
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

      {/* ── Free tier usage banner ── */}
      {tier === "FREE" && (
        <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 p-6 shadow-sm">
          {/* visual backing blob */}
          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 to-transparent pointer-events-none" />

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 relative z-10">
            <div className="space-y-1">
              <p className="font-bold text-sm flex items-center gap-2 font-mono">
                <Zap className="h-4.5 w-4.5 text-primary animate-pulse" />
                Free Tier Usage
              </p>
              <p className="text-xs text-muted-foreground mt-0.5 font-medium">
                {problemsThisMonth} of 3 problems used this month
              </p>
              <div className="mt-2 h-2 w-56 rounded-full bg-muted/60 dark:bg-muted/30 overflow-hidden border border-border/20">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                  style={{
                    width: `${Math.min((problemsThisMonth / 3) * 100, 100)}%`,
                  }}
                />
              </div>
            </div>
            <Link href="/pricing">
              <Button
                size="sm"
                className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white shadow-md hover:shadow-lg shadow-primary/10 transition-all cursor-pointer"
              >
                <Zap className="h-3.5 w-3.5 mr-1.5" />
                Upgrade to Pro
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* ── Stats Section ── */}
      <div className="grid gap-5 grid-cols-2 md:grid-cols-4 stagger-children">
        {STAT_CARDS.map(({ label, value, icon: Icon, gradient, bgGlow }) => (
          <Card
            key={label}
            className="relative overflow-hidden border border-border/40 bg-card/60 backdrop-blur-sm hover:border-primary/25 hover:shadow-md transition-all duration-300 cursor-pointer group"
          >
            <CardContent className="pt-6 pb-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider font-mono">
                    {label}
                  </p>
                  <p className="text-3.5xl font-extrabold mt-1.5 tracking-tight font-mono">
                    {value}
                  </p>
                </div>
                <div
                  className={`p-3 rounded-xl bg-gradient-to-br ${gradient} text-white shadow-md shadow-primary/5 transform group-hover:scale-105 transition-all duration-300`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              {/* Soft visual glow backing */}
              <div
                className={`absolute -bottom-6 -right-6 w-24 h-24 ${bgGlow} rounded-full blur-2xl group-hover:scale-125 transition-all duration-500`}
              />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* ── Recent Problems list — 2/3 ── */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg font-mono">Recent Problem Workspaces</h2>
            {problems.length > 5 && (
              <Link
                href="/dashboard/problems"
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 group cursor-pointer"
              >
                View all problems
                <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            )}
          </div>

          {problems.length === 0 ? (
            <Card className="border-dashed border-2 border-border/50 bg-card/20 py-16 text-center">
              <CardContent className="flex flex-col items-center gap-4">
                <div className="p-4 rounded-2xl bg-muted border border-border/20">
                  <Archive className="h-8 w-8 text-muted-foreground" />
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-sm">No active problem tree workspaces</p>
                  <p className="text-xs text-muted-foreground">
                    Define and break down your first operational challenge to get started.
                  </p>
                </div>
                <Link href="/dashboard/new">
                  <Button size="sm" className="cursor-pointer">
                    <Plus className="h-3.5 w-3.5 mr-1.5" />
                    Create First Problem
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4.5 stagger-children">
              {problemsWithProgress.map((problem) => {
                const style = STATUS_STYLES[problem.status] ?? STATUS_STYLES.DRAFT;
                return (
                  <Link
                    key={problem.id}
                    href={`/dashboard/problems/${problem.id}`}
                    className="block cursor-pointer group"
                  >
                    <Card className="bg-card/60 backdrop-blur-sm border border-border/40 hover:border-primary/25 hover:shadow-md transition-all duration-300 relative overflow-hidden">
                      {/* Left color bar decorator */}
                      <div className="absolute left-0 inset-y-0 w-1 bg-border group-hover:bg-primary transition-colors" />

                      <CardContent className="pt-5.5 pb-5.5 pl-6.5 pr-5.5">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <h3 className="font-bold text-sm truncate group-hover:text-primary transition-colors font-mono">
                                {problem.title}
                              </h3>
                              <span
                                className={`shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border ${style.bg} ${style.text}`}
                              >
                                {problem.status.replace("_", " ")}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground truncate mt-1.5 leading-relaxed">
                              {problem.description}
                            </p>

                            {/* Node Progress section */}
                            {problem.progress &&
                              problem.progress.total > 0 && (
                                <div className="mt-4">
                                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                                    <span className="font-mono">
                                      {problem.progress.completed}/
                                      {problem.progress.total} subnodes
                                    </span>
                                    <span className="font-bold text-foreground/80 font-mono">
                                      {problem.progress.percentage}%
                                    </span>
                                  </div>
                                  <div className="h-1.5 w-full rounded-full bg-muted/60 dark:bg-muted/30 overflow-hidden border border-border/20">
                                    <div
                                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                                      style={{
                                        width: `${problem.progress.percentage}%`,
                                      }}
                                    />
                                  </div>
                                </div>
                              )}

                            <div className="flex items-center gap-4.5 mt-4 text-xs font-semibold text-muted-foreground/60 font-mono">
                              <span>{formatDate(problem.updatedAt)}</span>
                              {problem._count.solutions > 0 && (
                                <span className="flex items-center gap-1 text-emerald-500">
                                  <Zap className="h-3 w-3 shrink-0" />
                                  {problem._count.solutions} solutions
                                </span>
                              )}
                              {problem._count.comments > 0 && (
                                <span className="flex items-center gap-1">
                                  <MessageSquare className="h-3 w-3 shrink-0" />
                                  {problem._count.comments} annotations
                                </span>
                              )}
                            </div>
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Sidebar Column — 1/3 ── */}
        <div className="space-y-6">
          {/* Recent Activity Log */}
          <Card className="bg-card/60 backdrop-blur-sm border border-border/40 shadow-sm relative overflow-hidden">
            <CardHeader className="pb-3 pt-6 border-b border-border/40">
              <CardTitle className="text-sm font-bold font-mono flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary animate-pulse" />
                Workspace Activity Log
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 pt-4">
              {recentActivity.length === 0 ? (
                <p className="text-xs text-muted-foreground py-6 text-center">
                  No actions logged yet
                </p>
              ) : (
                recentActivity.map((entry) => {
                  const meta = entry.metadata as Record<string, unknown>;
                  return (
                    <Link
                      key={entry.id}
                      href={`/dashboard/problems/${entry.problem.id}`}
                      className="block cursor-pointer group"
                    >
                      <div className="text-xs hover:bg-muted/50 rounded-xl p-3 -mx-1 border border-transparent hover:border-border/30 transition-all duration-200">
                        <p className="font-bold truncate group-hover:text-primary transition-colors font-mono">
                          {entry.problem.title}
                        </p>
                        <p className="text-muted-foreground mt-1">
                          {ACTIVITY_LABELS[entry.type] ?? entry.type}
                          {meta.nodeTitle ? ` · ${meta.nodeTitle}` : ""}
                        </p>
                        <p className="text-muted-foreground/50 mt-1 text-[10px] font-semibold font-mono uppercase tracking-wider">
                          {formatDate(entry.createdAt)}
                        </p>
                      </div>
                    </Link>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Quickstart links */}
          <Card className="bg-card/60 backdrop-blur-sm border border-border/40 shadow-sm">
            <CardHeader className="pb-3 pt-6 border-b border-border/40">
              <CardTitle className="text-sm font-bold font-mono">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-4">
              {[
                {
                  href: "/dashboard/new",
                  label: "Define new problem",
                  icon: Plus,
                  gradient: "from-indigo-500 to-violet-500",
                },
                {
                  href: "/dashboard/templates",
                  label: "Browse decomposition templates",
                  icon: LayoutGrid,
                  gradient: "from-emerald-500 to-teal-500",
                },
                {
                  href: "/dashboard/analytics",
                  label: "View resolution metrics",
                  icon: BarChart3,
                  gradient: "from-amber-500 to-orange-500",
                },
              ].map(({ href, label, icon: Icon, gradient }) => (
                <Link key={href} href={href} className="block cursor-pointer group">
                  <div className="flex items-center gap-3.5 rounded-xl p-3 hover:bg-muted/50 border border-transparent hover:border-border/30 transition-all duration-200 text-muted-foreground hover:text-foreground">
                    <div
                      className={`p-2 rounded-lg bg-gradient-to-br ${gradient} text-white shadow-md shadow-primary/5 shrink-0`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="flex-1 text-xs font-semibold font-mono tracking-tight">{label}</span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>

          {/* Premium Tier Info */}
          {tier !== "FREE" && (
            <Card className="relative overflow-hidden border border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent shadow-sm">
              <CardContent className="pt-6 pb-6">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-md shadow-primary/5 shrink-0">
                    <Zap className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-bold font-mono uppercase tracking-wider">{tier} Member</span>
                  <Badge
                    variant="default"
                    className="text-[10px] font-bold tracking-wider uppercase ml-auto bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-500/10"
                  >
                    {subscription?.status}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-3.5 leading-relaxed font-sans">
                  {tier === "ENTERPRISE"
                    ? "Your account features full team collaboration access, custom systems prompts and webhooks metrics."
                    : "Your account features unlimited problem workspaces and Claude response chat iteration."}
                </p>
              </CardContent>
              {/* Soft decorative background glow */}
              <div className="absolute -bottom-8 -right-8 w-28 h-28 bg-primary/10 rounded-full blur-2xl pointer-events-none" />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
