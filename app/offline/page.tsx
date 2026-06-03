"use client";

import { WifiOff } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center animate-in fade-in duration-500">
      <WifiOff className="h-16 w-16 text-muted-foreground animate-pulse" />
      <h1 className="text-2xl font-bold">You&apos;re offline</h1>
      <p className="text-muted-foreground max-w-sm">
        NexSolve AI needs an internet connection to work. Please check your network and try again.
      </p>
      <button
        onClick={() => window.location.reload()}
        className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium"
      >
        Try again
      </button>
    </div>
  );
}
