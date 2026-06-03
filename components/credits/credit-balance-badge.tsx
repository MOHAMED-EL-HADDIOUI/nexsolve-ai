"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";

interface BalanceResponse {
  credits: number;
  monthlyGrant: number;
}

export function CreditBalanceBadge({ pollMs = 60_000 }: { pollMs?: number }) {
  const [credits, setCredits] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch("/api/credits/balance", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as BalanceResponse;
        if (active) setCredits(data.credits);
      } catch {
        // Network errors are non-fatal — just skip the update.
      }
    };
    void load();
    const id = setInterval(load, pollMs);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [pollMs]);

  if (credits === null) return null;

  const low = credits <= 3;
  return (
    <Link
      href="/dashboard/settings/billing"
      aria-label={`${credits} credits remaining`}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
        low
          ? "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200"
          : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
      }`}
    >
      <Sparkles className="h-3.5 w-3.5" aria-hidden />
      <span>{credits.toLocaleString()}</span>
    </Link>
  );
}
