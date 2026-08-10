"use client";

import { useEffect, useRef } from "react";
import { getPusherClient, type PusherChannel } from "@/lib/pusher-client";
import type { NodeStatus } from "@/types";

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
  const channelRef = useRef<PusherChannel | null>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    if (!problemId) return;
    let mounted = true;

    getPusherClient().then((pusher) => {
      if (!pusher || !mounted) return;

      const channel = pusher.subscribe(`presence-problem-${problemId}`);
      channelRef.current = channel;

      channel.bind("node:status_changed", (data) => {
        if (mounted) optionsRef.current.onNodeStatusChanged?.(data as NodeStatusChangedEvent);
      });

      channel.bind("comment:new", (data) => {
        if (mounted) optionsRef.current.onCommentNew?.(data as CommentNewEvent);
      });

      channel.bind("solution:ready", (data) => {
        if (mounted) optionsRef.current.onSolutionReady?.(data as { nodeId: string });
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
