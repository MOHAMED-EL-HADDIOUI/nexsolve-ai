"use client";

import { useEffect, useState, useRef } from "react";
import { getPusherClient, type PusherChannel } from "@/lib/pusher-client";

export interface PresenceUser {
  id: string;
  name: string;
  image: string | null;
}

export function useProblemPresence(problemId: string) {
  const [activeUsers, setActiveUsers] = useState<PresenceUser[]>([]);
  const channelRef = useRef<PusherChannel | null>(null);

  useEffect(() => {
    if (!problemId) return;

    let mounted = true;

    getPusherClient().then((pusher) => {
      if (!pusher || !mounted) return;

      const channelName = `presence-problem-${problemId}`;
      const channel = pusher.subscribe(channelName);
      channelRef.current = channel;

      channel.bind("pusher:subscription_succeeded", (data) => {
        const members = data as {
          each: (cb: (member: { id: string; info: Record<string, unknown> }) => void) => void;
        };
        if (!mounted) return;
        const users: PresenceUser[] = [];
        members.each((member) => {
          users.push({
            id: member.id,
            name: String(member.info.name ?? ""),
            image: (member.info.image as string) ?? null,
          });
        });
        setActiveUsers(users);
      });

      channel.bind("pusher:member_added", (data) => {
        const member = data as { id: string; info: Record<string, unknown> };
        if (!mounted) return;
        setActiveUsers((prev) => {
          if (prev.some((u) => u.id === member.id)) return prev;
          return [
            ...prev,
            {
              id: member.id,
              name: String(member.info.name ?? ""),
              image: (member.info.image as string) ?? null,
            },
          ];
        });
      });

      channel.bind("pusher:member_removed", (data) => {
        const member = data as { id: string };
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
