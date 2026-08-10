import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Plus,
  Clock,
  CheckCircle2,
  Archive,
  MessageSquare,
  Zap,
  ArrowRight,
  FileText,
  LayoutGrid,
  BarChart3,
  Sparkles,
  Activity,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { calculateProgress } from "@/lib/progress";
import type { ProblemNode } from "@/types";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/auth/signin");
  }
  const userId = session.user.id;

  const currentMonth = new Date();
  currentMonth.setDate(1);
  currentMonth.setHours(0, 0, 0, 0);

  const [problems, subscription, problemsThisMonth, recentActivity] = await Promise.all([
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
      const progress = calculateProgress(p.treeData as unknown as ProblemNode);
      return { ...p, progress };
    } catch {
      return { ...p, progress: null };
    }
  });

  const STATUS_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
    SOLVED: {
      bg: "bg-emerald-100/80 dark:bg-emerald-950/30 border-emerald-500/15",
      text: "text-emerald-700 dark:text-emerald-400",
      dot: "bg-emerald-500",
    },
    IN_PROGRESS: {
      bg: "bg-indigo-100/80 dark:bg-indigo-950/30 border-indigo-500/15",
      text: "text-indigo-700 dark:text-indigo-400",
      dot: "bg-indigo-500",
    },
    DRAFT: {
      bg: "bg-slate-100/80 dark:bg-slate-800/30 border-border/20",
      text: "text-slate-600 dark:text-slate-300",
      dot: "bg-slate-400",
    },
    ARCHIVED: {
      bg: "bg-amber-100/80 dark:bg-amber-950/30 border-amber-500/15",
      text: "text-amber-700 dark:text-amber-400",
      dot: "bg-amber-500",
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
    <div className="p-5 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 max-w-7xl mx-auto animate-fade-in">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground/70 mt-1">
            Welcome back, {session?.user?.name?.split(" ")[0] ?? "there"}!
          </p>
        </div>
        <Link href="/dashboard/new">
          <Button className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white shadow-md hover:shadow-lg shadow-indigo-500/10 transition-all cursor-pointer h-10 px-5 text-sm gap-1.5">
            <Plus className="h-4 w-4" />
            New Problem
          </Button>
        </Link>
      </div>

      {/* ── Free tier usage banner ── */}
      {tier === "FREE" && (
        <div className="relative overflow-hidden rounded-xl border border-primary/15 bg-gradient-to-r from-primary/[0.04] via-primary/[0.08] to-primary/[0.04] p-5 shadow-sm">
          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 to-transparent pointer-events-none" />
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
            <div className="space-y-2">
              <p className="font-semibold text-sm flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                Free Tier — {problemsThisMonth} of 3 problems used
              </p>
              <div
                className="h-2 w-48 sm:w-56 rounded-full bg-muted/50 border border-border/20 overflow-hidden"
                role="progressbar"
                aria-valuenow={problemsThisMonth}
                aria-valuemin={0}
                aria-valuemax={3}
                aria-label={`Free tier usage: ${problemsThisMonth} of 3 problems`}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                  style={{ width: `${Math.min((problemsThisMonth / 3) * 100, 100)}%` }}
                />
              </div>
            </div>
            <Link href="/pricing">
              <Button
                size="sm"
                className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white shadow-md hover:shadow-lg cursor-pointer h-9 text-xs font-semibold"
              >
                <Zap className="h-3.5 w-3.5 mr-1.5" />
                Upgrade to Pro
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* ── Stats Section ── */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-4 stagger-children">
        {STAT_CARDS.map(({ label, value, icon: Icon, gradient, bgGlow }) => (
          <Card
            key={label}
            className="relative overflow-hidden border border-border/40 bg-card/50 hover:shadow-sm transition-all duration-200"
          >
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider">
                    {label}
                  </p>
                  <p className="text-3xl font-extrabold mt-1 tracking-tight">{value}</p>
                </div>
                <div
                  className={`p-3 rounded-xl bg-gradient-to-br ${gradient} text-white shadow-sm shrink-0`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div
                className={`absolute -bottom-6 -right-6 w-20 h-20 ${bgGlow} rounded-full blur-2xl pointer-events-none`}
              />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* ── Recent Problems list — 2/3 ── */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base tracking-tight">Recent Problems</h2>
            {problems.length > 5 && (
              <Link
                href="/dashboard/problems"
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 group cursor-pointer"
              >
                View all
                <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            )}
          </div>

          {problems.length === 0 ? (
            <Card className="border-dashed border-2 border-border/40 bg-card/10 py-14 text-center">
              <CardContent className="flex flex-col items-center gap-4">
                <div className="p-3.5 rounded-2xl bg-muted/50 border border-border/20">
                  <Archive className="h-7 w-7 text-muted-foreground/60" />
                </div>
                <div className="space-y-1">
                  <p className="font-semibold text-sm">No problems yet</p>
                  <p className="text-xs text-muted-foreground/70 max-w-xs mx-auto">
                    Define and break down your first challenge to get started.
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
            <div className="space-y-3.5 stagger-children">
              {problemsWithProgress.map((problem) => {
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
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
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
                            <p className="text-xs text-muted-foreground/70 truncate mt-1 leading-relaxed">
                              {problem.description}
                            </p>

                            {problem.progress && problem.progress.total > 0 && (
                              <div className="mt-3.5">
                                <div className="flex items-center justify-between text-xs text-muted-foreground/60 mb-1">
                                  <span className="font-mono text-[11px]">
                                    {problem.progress.completed}/{problem.progress.total} nodes
                                  </span>
                                  <span className="font-semibold text-[11px]">
                                    {problem.progress.percentage}%
                                  </span>
                                </div>
                                <div
                                  className="h-1.5 w-full rounded-full bg-muted/40 border border-border/10 overflow-hidden"
                                  role="progressbar"
                                  aria-valuenow={problem.progress.percentage}
                                  aria-valuemin={0}
                                  aria-valuemax={100}
                                  aria-label={`${problem.progress.percentage}% complete`}
                                >
                                  <div
                                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                                    style={{ width: `${problem.progress.percentage}%` }}
                                  />
                                </div>
                              </div>
                            )}

                            <div className="flex items-center gap-4 mt-3 text-[11px] font-medium text-muted-foreground/50">
                              <span className="font-mono">{formatDate(problem.updatedAt)}</span>
                              {problem._count.solutions > 0 && (
                                <span className="flex items-center gap-1 text-emerald-500/80">
                                  <Zap className="h-3 w-3" />
                                  {problem._count.solutions}
                                </span>
                              )}
                              {problem._count.comments > 0 && (
                                <span className="flex items-center gap-1">
                                  <MessageSquare className="h-3 w-3" />
                                  {problem._count.comments}
                                </span>
                              )}
                            </div>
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
        </div>

        {/* ── Sidebar — 1/3 ── */}
        <div className="space-y-5">
          {/* Activity */}
          <Card className="bg-card/50 border border-border/40 shadow-sm">
            <CardHeader className="pb-3 pt-5 border-b border-border/30">
              <CardTitle className="text-sm font-bold tracking-tight flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" />
                Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 pt-3.5">
              {recentActivity.length === 0 ? (
                <p className="text-xs text-muted-foreground/60 py-5 text-center">No activity yet</p>
              ) : (
                recentActivity.map((entry) => {
                  const meta = entry.metadata as Record<string, unknown>;
                  return (
                    <Link
                      key={entry.id}
                      href={`/dashboard/problems/${entry.problem.id}`}
                      className="block cursor-pointer group"
                    >
                      <div className="text-xs hover:bg-muted/30 rounded-lg p-2.5 -mx-1 border border-transparent hover:border-border/20 transition-all duration-150">
                        <p className="font-semibold truncate group-hover:text-primary transition-colors">
                          {entry.problem.title}
                        </p>
                        <p className="text-muted-foreground/60 mt-0.5 text-[11px]">
                          {ACTIVITY_LABELS[entry.type] ?? entry.type}
                          {meta.nodeTitle ? ` · ${meta.nodeTitle}` : ""}
                        </p>
                        <p className="text-muted-foreground/40 mt-0.5 text-[10px] font-mono">
                          {formatDate(entry.createdAt)}
                        </p>
                      </div>
                    </Link>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="bg-card/50 border border-border/40 shadow-sm">
            <CardHeader className="pb-3 pt-5 border-b border-border/30">
              <CardTitle className="text-sm font-bold tracking-tight">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 pt-3.5">
              {[
                {
                  href: "/dashboard/new",
                  label: "New problem",
                  icon: Plus,
                  gradient: "from-indigo-500 to-violet-500",
                },
                {
                  href: "/dashboard/templates",
                  label: "Browse templates",
                  icon: LayoutGrid,
                  gradient: "from-emerald-500 to-teal-500",
                },
                {
                  href: "/dashboard/analytics",
                  label: "View analytics",
                  icon: BarChart3,
                  gradient: "from-amber-500 to-orange-500",
                },
              ].map(({ href, label, icon: Icon, gradient }) => (
                <Link key={href} href={href} className="block cursor-pointer group">
                  <div className="flex items-center gap-3 rounded-lg p-2.5 hover:bg-muted/30 border border-transparent hover:border-border/20 transition-all duration-150 text-muted-foreground/70 hover:text-foreground">
                    <div
                      className={`p-2 rounded-lg bg-gradient-to-br ${gradient} text-white shadow-sm shrink-0`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <span className="flex-1 text-xs font-medium">{label}</span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>

          {/* Premium Tier Info */}
          {tier !== "FREE" && (
            <Card className="relative overflow-hidden border border-primary/15 bg-gradient-to-br from-primary/[0.06] via-primary/[0.03] to-transparent shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-sm shrink-0">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <span className="font-semibold text-sm tracking-tight">{tier} Member</span>
                </div>
                <p className="text-xs text-muted-foreground/70 leading-relaxed">
                  {tier === "ENTERPRISE"
                    ? "Full team collaboration, custom prompts, and webhooks."
                    : "Unlimited problems, AI chat, and file attachments."}
                </p>
              </CardContent>
              <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-primary/10 rounded-full blur-2xl pointer-events-none" />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
