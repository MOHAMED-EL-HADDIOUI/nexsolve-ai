"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";

interface Pack {
  id: string;
  credits: number;
  priceCents: number;
  label: string;
}

export function CreditPackButtons({ packs }: { packs: Pack[] }) {
  const [pending, setPending] = useState<string | null>(null);
  const { toast } = useToast();

  const purchase = async (packId: string) => {
    setPending(packId);
    try {
      const res = await fetch("/api/credits/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packId }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        toast({
          title: "Couldn't start checkout",
          description: data.error ?? "Please try again.",
          variant: "destructive",
        });
        return;
      }
      window.location.href = data.url;
    } catch {
      toast({ title: "Network error", description: "Please try again.", variant: "destructive" });
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="grid sm:grid-cols-3 gap-3">
      {packs.map((p) => (
        <Card key={p.id}>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">{p.label}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-2xl font-semibold">
              ${(p.priceCents / 100).toFixed(2)}
              <span className="text-sm font-normal text-muted-foreground">
                {" "}
                · ${((p.priceCents / 100) / p.credits).toFixed(3)}/credit
              </span>
            </p>
            <Button
              className="w-full"
              onClick={() => purchase(p.id)}
              disabled={pending !== null}
            >
              {pending === p.id ? "Redirecting..." : "Buy"}
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
