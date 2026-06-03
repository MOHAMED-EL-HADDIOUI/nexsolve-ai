"use client";

import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/components/ui/use-toast";
import type { NodeStatus } from "@/types";
import { Circle, Clock, CheckCircle2, XCircle } from "lucide-react";

const STATUS_CONFIG: Record<
  NodeStatus,
  { label: string; className: string; icon: React.ReactNode }
> = {
  TODO: {
    label: "To Do",
    className: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
    icon: <Circle className="h-3 w-3" />,
  },
  IN_PROGRESS: {
    label: "In Progress",
    className: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
    icon: <Clock className="h-3 w-3" />,
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    icon: <CheckCircle2 className="h-3 w-3" />,
  },
  BLOCKED: {
    label: "Blocked",
    className: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
    icon: <XCircle className="h-3 w-3" />,
  },
};

interface NodeStatusBadgeProps {
  problemId: string;
  nodeId: string;
  status?: NodeStatus;
  onStatusChange?: (nodeId: string, newStatus: NodeStatus) => void;
  readonly?: boolean;
}

export function NodeStatusBadge({
  problemId,
  nodeId,
  status = "TODO",
  onStatusChange,
  readonly = false,
}: NodeStatusBadgeProps) {
  const [currentStatus, setCurrentStatus] = useState<NodeStatus>(status);
  const [isUpdating, setIsUpdating] = useState(false);
  const { toast } = useToast();

  const config = STATUS_CONFIG[currentStatus];

  const handleStatusChange = async (newStatus: NodeStatus) => {
    if (newStatus === currentStatus || isUpdating) return;
    setIsUpdating(true);

    try {
      const res = await fetch(
        `/api/problems/${problemId}/nodes/${nodeId}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      if (!res.ok) throw new Error("Failed to update status");

      setCurrentStatus(newStatus);
      onStatusChange?.(nodeId, newStatus);
    } catch {
      toast({
        title: "Error",
        description: "Failed to update node status",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  if (readonly) {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${config.className}`}
      >
        {config.icon}
        {config.label}
      </span>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          disabled={isUpdating}
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium cursor-pointer transition-opacity ${config.className} ${isUpdating ? "opacity-50" : "hover:opacity-80"}`}
        >
          {config.icon}
          {config.label}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {(Object.keys(STATUS_CONFIG) as NodeStatus[]).map((s) => (
          <DropdownMenuItem
            key={s}
            onClick={() => handleStatusChange(s)}
            className="flex items-center gap-2"
          >
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_CONFIG[s].className}`}
            >
              {STATUS_CONFIG[s].icon}
              {STATUS_CONFIG[s].label}
            </span>
            {s === currentStatus && (
              <span className="text-xs text-muted-foreground ml-auto">current</span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
