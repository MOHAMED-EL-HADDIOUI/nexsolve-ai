"use client";

import { useEffect, useRef, useCallback } from "react";
import { getPusherClient } from "@/lib/pusher-client";
import type { NodeStatus, ProblemNode } from "@/types";

interface NodeStatusChangedEvent {
  nodeId: string;
  status: NodeStatus;
  completedAt: string | null;
  previousStatus: NodeStatus;
  userId: string;
  nodeTitle: string;
}

interface CommentNewEvent {
  comment: {
    id: string;
    content: string;
    nodeId?: string | null;
    user: { id: string; name: string | null; image: string | null };
    createdAt: string;
  };
  userId: string;
}

interface UseRealtimeNodesOptions {
  onNodeStatusChanged?: (event: NodeStatusChangedEvent) => void;
  onCommentNew?: (event: CommentNewEvent) => void;
  onSolutionReady?: (event: { nodeId: string }) => void;
}

export function useRealtimeNodes(
  problemId: string,
  options: UseRealtimeNodesOptions = {}
) {
  const channelRef = useRef<any>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    if (!problemId) return;
    let mounted = true;

    getPusherClient().then((pusher) => {
      if (!pusher || !mounted) return;

      const channel = pusher.subscribe(`presence-problem-${problemId}`);
      channelRef.current = channel;

      channel.bind("node:status_changed", (data: NodeStatusChangedEvent) => {
        if (mounted) optionsRef.current.onNodeStatusChanged?.(data);
      });

      channel.bind("comment:new", (data: CommentNewEvent) => {
        if (mounted) optionsRef.current.onCommentNew?.(data);
      });

      channel.bind("solution:ready", (data: { nodeId: string }) => {
        if (mounted) optionsRef.current.onSolutionReady?.(data);
      });
    });

    return () => {
      mounted = false;
      // Presence channel shared with useProblemPresence — don't unsubscribe here,
      // let that hook own the lifecycle. Just unbind our event handlers.
      channelRef.current?.unbind("node:status_changed");
      channelRef.current?.unbind("comment:new");
      channelRef.current?.unbind("solution:ready");
    };
  }, [problemId]);
}
