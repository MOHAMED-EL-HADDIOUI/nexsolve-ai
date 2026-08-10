"use client";

import { WifiOff, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-5 p-6 text-center bg-background">
      <div className="p-4 rounded-2xl bg-muted/50 border border-border/40">
        <WifiOff className="h-12 w-12 text-muted-foreground/50" />
      </div>
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight">You&apos;re offline</h1>
        <p className="text-sm text-muted-foreground/70 max-w-sm leading-relaxed">
          NexSolve AI needs an internet connection to work. Please check your network and try again.
        </p>
      </div>
      <Button
        onClick={() => window.location.reload()}
        className="cursor-pointer gap-2"
        size="lg"
      >
        <RefreshCw className="h-4 w-4" />
        Try Again
      </Button>
    </div>
  );
}
