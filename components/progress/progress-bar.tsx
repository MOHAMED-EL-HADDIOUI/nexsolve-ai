"use client";

import type { ProgressMetrics } from "@/types";
import { CheckCircle2, Clock, XCircle, Circle } from "lucide-react";

interface ProgressBarProps {
  metrics: ProgressMetrics;
  className?: string;
}

export function ProgressBar({ metrics, className = "" }: ProgressBarProps) {
  const { total, completed, inProgress, blocked, todo, percentage } = metrics;

  if (total === 0) return null;

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-foreground">Progress</span>
        <span className="text-muted-foreground font-mono">{percentage}%</span>
      </div>

      {/* Segmented bar */}
      <div className="flex h-2 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800">
        {completed > 0 && (
          <div
            className="bg-green-500 transition-all duration-500"
            style={{ width: `${(completed / total) * 100}%` }}
          />
        )}
        {inProgress > 0 && (
          <div
            className="bg-blue-500 transition-all duration-500"
            style={{ width: `${(inProgress / total) * 100}%` }}
          />
        )}
        {blocked > 0 && (
          <div
            className="bg-red-500 transition-all duration-500"
            style={{ width: `${(blocked / total) * 100}%` }}
          />
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <CheckCircle2 className="h-3 w-3 text-green-500" />
          {completed} done
        </span>
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3 text-blue-500" />
          {inProgress} active
        </span>
        {blocked > 0 && (
          <span className="flex items-center gap-1">
            <XCircle className="h-3 w-3 text-red-500" />
            {blocked} blocked
          </span>
        )}
        <span className="flex items-center gap-1">
          <Circle className="h-3 w-3 text-gray-400" />
          {todo} todo
        </span>
      </div>
    </div>
  );
}
