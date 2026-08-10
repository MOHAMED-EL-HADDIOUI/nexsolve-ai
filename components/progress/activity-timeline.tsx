"use client";

import { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, Activity } from "lucide-react";
import type { ActivityLogEntry } from "@/types";

const TYPE_LABELS: Record<string, string> = {
  status_changed: "changed status",
  solution_generated: "generated solution",
  comment_added: "added a comment",
};

interface StatusChangeMeta {
  nodeTitle?: string;
  previousStatus?: string;
  newStatus?: string;
}

function getStatusLabel(status: string | undefined): string {
  const map: Record<string, string> = {
    TODO: "To Do",
    IN_PROGRESS: "In Progress",
    COMPLETED: "Completed",
    BLOCKED: "Blocked",
  };
  return status ? (map[status] ?? status) : "Unknown";
}

interface ActivityTimelineProps {
  problemId: string;
}

export function ActivityTimeline({ problemId }: ActivityTimelineProps) {
  const [logs, setLogs] = useState<ActivityLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/problems/${problemId}/activity`)
      .then((r) => r.json())
      .then((data) => setLogs(Array.isArray(data) ? data : []))
      .catch(() => setLogs([]))
      .finally(() => setIsLoading(false));
  }, [problemId]);

  if (isLoading) {
    return (
      <div className="flex justify-center py-6">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
        <Activity className="h-8 w-8 mb-2 opacity-40" />
        <p className="text-sm">No activity yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {logs.map((log) => {
        const meta = log.metadata as StatusChangeMeta;
        return (
          <div key={log.id} className="flex items-start gap-3 text-sm">
            <Avatar className="h-6 w-6 shrink-0 mt-0.5">
              <AvatarImage src={log.user.image ?? undefined} />
              <AvatarFallback className="text-xs">
                {log.user.name?.[0] ?? "?"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-foreground">
                <span className="font-medium">{log.user.name ?? "Someone"}</span>{" "}
                {TYPE_LABELS[log.type] ?? log.type}
                {log.type === "status_changed" && meta?.nodeTitle && (
                  <>
                    {" "}
                    on <span className="font-medium">{meta.nodeTitle}</span>
                    {" "}
                    <span className="text-muted-foreground">
                      ({getStatusLabel(meta.previousStatus)} →{" "}
                      {getStatusLabel(meta.newStatus)})
                    </span>
                  </>
                )}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
