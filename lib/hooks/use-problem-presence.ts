"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { getPusherClient } from "@/lib/pusher-client";

export interface PresenceUser {
  id: string;
  name: string;
  image: string | null;
}

export function useProblemPresence(problemId: string) {
  const [activeUsers, setActiveUsers] = useState<PresenceUser[]>([]);
  const channelRef = useRef<any>(null);

  useEffect(() => {
    if (!problemId) return;

    let mounted = true;

    getPusherClient().then((pusher) => {
      if (!pusher || !mounted) return;

      const channelName = `presence-problem-${problemId}`;
      const channel = pusher.subscribe(channelName);
      channelRef.current = channel;

      channel.bind("pusher:subscription_succeeded", (members: any) => {
        if (!mounted) return;
        const users: PresenceUser[] = [];
        members.each((member: any) => {
          users.push({ id: member.id, ...member.info });
        });
        setActiveUsers(users);
      });

      channel.bind("pusher:member_added", (member: any) => {
        if (!mounted) return;
        setActiveUsers((prev) => {
          if (prev.some((u) => u.id === member.id)) return prev;
          return [...prev, { id: member.id, ...member.info }];
        });
      });

      channel.bind("pusher:member_removed", (member: any) => {
        if (!mounted) return;
        setActiveUsers((prev) => prev.filter((u) => u.id !== member.id));
      });
    });

    return () => {
      mounted = false;
      if (channelRef.current) {
        channelRef.current.unsubscribe();
        channelRef.current = null;
      }
    };
  }, [problemId]);

  return { activeUsers };
}
