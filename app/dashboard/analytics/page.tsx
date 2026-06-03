"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, TrendingUp, Zap, Flame, CheckCircle2 } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { format } from "date-fns";

interface AnalyticsData {
  problemsCreated: {
    total: number;
    last7d: number;
    last30d: number;
    chart: { date: string; count: number }[];
  };
  solutionsGenerated: { total: number; last30d: number };
  aiTokensUsed: { total: number; thisMonth: number };
  nodesCompleted: number;
  streakDays: number;
}

function MetricCard({
  title,
  value,
  subtitle,
  icon,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="text-muted-foreground">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
      </CardContent>
    </Card>
  );
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics/user")
      .then((r) => r.json())
      .then(setData)
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!data) {
    return <div className="text-center py-16 text-muted-foreground">Failed to load analytics</div>;
  }

  const chartData = data.problemsCreated.chart.map((d) => ({
    date: format(new Date(d.date), "MMM d"),
    problems: d.count,
  }));

  return (
    <div className="container max-w-6xl py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Analytics</h1>
        <p className="text-muted-foreground">Your problem-solving activity at a glance</p>
      </div>

      {/* Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Problems Created"
          value={data.problemsCreated.total}
          subtitle={`${data.problemsCreated.last7d} this week`}
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <MetricCard
          title="Solutions Generated"
          value={data.solutionsGenerated.total}
          subtitle={`${data.solutionsGenerated.last30d} last 30 days`}
          icon={<Zap className="h-4 w-4" />}
        />
        <MetricCard
          title="Nodes Completed"
          value={data.nodesCompleted}
          subtitle="All time"
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
        <MetricCard
          title="Current Streak"
          value={`${data.streakDays} day${data.streakDays !== 1 ? "s" : ""}`}
          subtitle="Keep it up!"
          icon={<Flame className="h-4 w-4" />}
        />
      </div>

      {/* Problems over time chart */}
      <Card>
        <CardHeader>
          <CardTitle>Problems Created — Last 30 Days</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11 }}
                tickFormatter={(v, i) => (i % 5 === 0 ? v : "")}
              />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="problems"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* AI token usage */}
      <Card>
        <CardHeader>
          <CardTitle>AI Token Usage This Month</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold mb-2">
            {data.aiTokensUsed.thisMonth.toLocaleString()}
            <span className="text-sm font-normal text-muted-foreground ml-2">tokens</span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all"
              style={{
                width: `${Math.min((data.aiTokensUsed.thisMonth / 100_000) * 100, 100)}%`,
              }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            of 100,000 token soft limit
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
