"use client";

import { useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/components/ui/use-toast";
import { useProblemPresence } from "@/lib/hooks/use-problem-presence";
import { useSession } from "next-auth/react";

const MAX_VISIBLE = 4;

// Deterministic color per user id
const USER_COLORS = [
  "bg-blue-500",
  "bg-green-500",
  "bg-purple-500",
  "bg-orange-500",
  "bg-pink-500",
  "bg-teal-500",
  "bg-red-500",
  "bg-indigo-500",
];
function colorForId(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) | 0;
  return USER_COLORS[Math.abs(hash) % USER_COLORS.length];
}

interface PresenceAvatarsProps {
  problemId: string;
}

export function PresenceAvatars({ problemId }: PresenceAvatarsProps) {
  const { activeUsers } = useProblemPresence(problemId);
  const { data: session } = useSession();
  const { toast } = useToast();
  const prevCountRef = useRef(activeUsers.length);

  // Toast when someone joins (skip self)
  useEffect(() => {
    const prev = prevCountRef.current;
    if (activeUsers.length > prev) {
      const newUser = activeUsers[activeUsers.length - 1];
      if (newUser.id !== session?.user?.id) {
        toast({
          title: `${newUser.name ?? "Someone"} joined`,
          description: "Now viewing this problem",
          duration: 3000,
        });
      }
    }
    prevCountRef.current = activeUsers.length;
  }, [activeUsers, session?.user?.id, toast]);

  // Others = everyone except self
  const others = activeUsers.filter((u) => u.id !== session?.user?.id);
  if (others.length === 0) return null;

  const visible = others.slice(0, MAX_VISIBLE);
  const overflow = others.length - MAX_VISIBLE;

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex items-center -space-x-2">
        {visible.map((user) => (
          <Tooltip key={user.id}>
            <TooltipTrigger asChild>
              <Avatar className="h-7 w-7 ring-2 ring-background cursor-default">
                <AvatarImage src={user.image ?? undefined} />
                <AvatarFallback className={`text-xs text-white ${colorForId(user.id)}`}>
                  {user.name?.[0]?.toUpperCase() ?? "?"}
                </AvatarFallback>
              </Avatar>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              {user.name ?? "Anonymous"} — viewing
            </TooltipContent>
          </Tooltip>
        ))}

        {overflow > 0 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="h-7 w-7 rounded-full bg-muted ring-2 ring-background flex items-center justify-center cursor-default">
                <span className="text-xs font-medium text-muted-foreground">+{overflow}</span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              {overflow} more viewer{overflow > 1 ? "s" : ""}
            </TooltipContent>
          </Tooltip>
        )}
      </div>
    </TooltipProvider>
  );
}
