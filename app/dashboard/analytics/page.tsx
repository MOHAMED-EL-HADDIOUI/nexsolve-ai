"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, TrendingUp, Zap, Flame, CheckCircle2, Activity, AlertCircle } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { format } from "date-fns";
import type { AnalyticsData } from "@/types";

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  gradient?: string;
}

function MetricCard({
  title,
  value,
  subtitle,
  icon,
  gradient = "from-indigo-500 to-violet-500",
}: MetricCardProps) {
  return (
    <Card className="border-border/40 bg-card/50 hover:shadow-sm transition-all duration-200 relative overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 pt-5 px-5">
        <CardTitle className="text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider">
          {title}
        </CardTitle>
        <div className="text-muted-foreground/50">{icon}</div>
      </CardHeader>
      <CardContent className="px-5 pb-5">
        <div className="text-2xl font-extrabold tracking-tight">{value}</div>
        {subtitle && <p className="text-xs text-muted-foreground/60 mt-1">{subtitle}</p>}
      </CardContent>
      <div
        className={`absolute -bottom-6 -right-6 w-20 h-20 bg-gradient-to-br ${gradient}/5 rounded-full blur-2xl pointer-events-none`}
      />
    </Card>
  );
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/api/analytics/user")
      .then((r) => {
        if (!r.ok) throw new Error("Failed");
        return r.json();
      })
      .then(setData)
      .catch(() => setError(true))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground/60" />
          <p className="text-sm text-muted-foreground/60">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3 text-center">
          <AlertCircle className="h-8 w-8 text-muted-foreground/40" />
          <p className="text-sm font-medium text-muted-foreground/70">Failed to load analytics</p>
          <button
            onClick={() => window.location.reload()}
            className="text-xs text-primary hover:underline cursor-pointer"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const chartData = data.problemsCreated.chart.map((d) => ({
    date: format(new Date(d.date), "MMM d"),
    problems: d.count,
  }));

  return (
    <div className="p-5 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-sm text-muted-foreground/70">
          Your problem-solving activity at a glance
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 stagger-children">
        <MetricCard
          title="Problems Created"
          value={data.problemsCreated.total}
          subtitle={`${data.problemsCreated.last7d} this week`}
          icon={<TrendingUp className="h-4 w-4" />}
          gradient="from-indigo-500 to-violet-500"
        />
        <MetricCard
          title="Solutions Generated"
          value={data.solutionsGenerated.total}
          subtitle={`${data.solutionsGenerated.last30d} last 30 days`}
          icon={<Zap className="h-4 w-4" />}
          gradient="from-emerald-500 to-teal-500"
        />
        <MetricCard
          title="Nodes Completed"
          value={data.nodesCompleted}
          subtitle="All time"
          icon={<CheckCircle2 className="h-4 w-4" />}
          gradient="from-blue-500 to-cyan-500"
        />
        <MetricCard
          title="Current Streak"
          value={`${data.streakDays} day${data.streakDays !== 1 ? "s" : ""}`}
          subtitle="Keep it up!"
          icon={<Flame className="h-4 w-4" />}
          gradient="from-amber-500 to-orange-500"
        />
      </div>

      {/* Problems over time chart */}
      <Card className="border-border/40 bg-card/50 shadow-sm">
        <CardHeader className="pb-3 pt-5 px-5">
          <CardTitle className="text-sm font-bold tracking-tight">
            Problems Created — Last 30 Days
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          {chartData.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center">
              <Activity className="h-8 w-8 text-muted-foreground/20 mb-2" />
              <p className="text-sm text-muted-foreground/50">No data yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted/50" strokeWidth={1} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v, i) =>
                    i % Math.max(1, Math.floor(chartData.length / 6)) === 0 ? v : ""
                  }
                  className="text-muted-foreground/50"
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11 }}
                  className="text-muted-foreground/50"
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid hsl(var(--border))",
                    background: "hsl(var(--card))",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="problems"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "hsl(var(--primary))" }}
                  activeDot={{ r: 5, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* AI Token Usage */}
      <Card className="border-border/40 bg-card/50 shadow-sm">
        <CardHeader className="pb-3 pt-5 px-5">
          <CardTitle className="text-sm font-bold tracking-tight">
            AI Token Usage This Month
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <div className="text-3xl font-extrabold tracking-tight mb-3">
            {data.aiTokensUsed.thisMonth.toLocaleString()}
            <span className="text-sm font-normal text-muted-foreground/60 ml-2">tokens</span>
          </div>
          <div className="h-2 rounded-full bg-muted/40 border border-border/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-500"
              style={{ width: `${Math.min((data.aiTokensUsed.thisMonth / 100_000) * 100, 100)}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground/50 mt-2">of 100,000 token soft limit</p>
        </CardContent>
      </Card>
    </div>
  );
}
