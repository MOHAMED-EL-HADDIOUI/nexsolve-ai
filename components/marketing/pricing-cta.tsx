"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Loader2, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/use-toast";

interface Plan {
  name: string;
  price: { monthly: string; annual: string };
  priceId: { monthly: string | null | undefined; annual: string | null | undefined };
  description: string;
  features: string[];
  popular: boolean;
  tier: string | null;
}

interface PricingCtaProps {
  plans: Plan[];
  isLoggedIn: boolean;
  /** Server-resolved A/B variant id for the free-tier CTA copy. */
  freeCtaVariant?: "control" | "concrete";
}

export function PricingCta({ plans, isLoggedIn, freeCtaVariant = "control" }: PricingCtaProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [annual, setAnnual] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);

  const handleUpgrade = async (plan: Plan) => {
    if (!plan.tier) {
      router.push("/auth/signup");
      return;
    }
    if (!isLoggedIn) {
      router.push("/auth/signin");
      return;
    }

    const priceId = annual ? plan.priceId.annual : plan.priceId.monthly;
    if (!priceId) {
      toast({ title: "Stripe price token not configured", variant: "destructive" });
      return;
    }

    setLoading(plan.tier);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId }),
      });
      if (!res.ok) throw new Error("Failed to create checkout");
      const { url } = await res.json();
      window.location.href = url;
    } catch {
      toast({ title: "Failed to start checkout process", variant: "destructive" });
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="space-y-12">
      {/* Annual/Monthly Switcher */}
      <div className="flex items-center justify-center gap-3.5 select-none">
        <span
          className={`text-sm font-semibold transition-colors duration-200 ${
            !annual ? "text-foreground" : "text-muted-foreground"
          }`}
        >
          Monthly Billing
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={annual}
          onClick={() => setAnnual((v) => !v)}
          className={`relative inline-flex h-7.5 w-14.5 items-center rounded-full transition-all duration-300 shadow-inner border border-border/40 cursor-pointer ${
            annual ? "bg-gradient-to-r from-indigo-500 to-indigo-600" : "bg-muted"
          }`}
        >
          <span
            className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition-transform duration-300 ${
              annual ? "translate-x-7.5" : "translate-x-0.5"
            }`}
          />
        </button>
        <span
          className={`text-sm font-semibold flex items-center gap-2 transition-colors duration-200 ${
            annual ? "text-foreground" : "text-muted-foreground"
          }`}
        >
          Annual Billing
          <Badge
            variant="secondary"
            className="text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-0"
          >
            Save 20%
          </Badge>
        </span>
      </div>

      {/* Plan Cards Grid */}
      <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch stagger-children">
        {plans.map((plan) => {
          const isFeatured = plan.popular;
          return (
            <Card
              key={plan.name}
              className={`relative flex flex-col transition-all duration-300 bg-card/60 backdrop-blur-md border border-border/40 overflow-hidden cursor-pointer ${
                isFeatured
                  ? "border-indigo-500/40 shadow-xl ring-1 ring-indigo-500/20 md:scale-[1.03] md:hover:scale-[1.04]"
                  : "hover:border-primary/20 hover:shadow-md"
              }`}
            >
              {/* Optional header visual decorator */}
              {isFeatured && (
                <>
                  <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 via-primary to-emerald-500" />
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10">
                    <Badge className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white border-0 shadow-lg px-4 py-1 text-[10px] font-bold tracking-wider uppercase">
                      <Sparkles className="h-3 w-3 mr-1 animate-pulse" />
                      Popular choice
                    </Badge>
                  </div>
                </>
              )}

              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-bold font-mono tracking-tight">
                  {plan.name}
                </CardTitle>
                <CardDescription className="text-xs min-h-[32px] text-muted-foreground">
                  {plan.description}
                </CardDescription>
                <div className="mt-6 flex items-baseline gap-1.5">
                  <span className="text-4xl sm:text-5xl font-extrabold tracking-tight font-mono">
                    {annual ? plan.price.annual : plan.price.monthly}
                  </span>
                  {plan.tier && (
                    <span className="text-muted-foreground text-sm font-medium">/month</span>
                  )}
                </div>
                {annual && plan.tier && (
                  <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground/60 mt-1 font-mono">
                    billed annually
                  </p>
                )}
              </CardHeader>

              <CardContent className="flex-1 flex flex-col space-y-8 pt-4">
                <ul className="space-y-3.5 flex-1">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <div className="mt-0.5 shrink-0 h-5 w-5 rounded-full bg-emerald-100 dark:bg-emerald-950/40 flex items-center justify-center border border-emerald-500/10">
                        <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <span className="text-sm text-muted-foreground/90 font-medium">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <Button
                  className={`w-full h-11.5 text-sm font-semibold transition-all duration-300 cursor-pointer ${
                    isFeatured
                      ? "bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white shadow-md hover:shadow-lg shadow-indigo-500/10"
                      : "border-border/80 hover:border-primary/40 hover:bg-primary/5"
                  }`}
                  variant={isFeatured ? "default" : "outline"}
                  onClick={() => handleUpgrade(plan)}
                  disabled={loading === plan.tier}
                >
                  {loading === plan.tier ? (
                    <Loader2 className="h-4.5 w-4.5 animate-spin mx-auto" />
                  ) : plan.tier ? (
                    `Upgrade to ${plan.name}`
                  ) : freeCtaVariant === "concrete" ? (
                    "Get Started Free"
                  ) : (
                    "Start Free Trial"
                  )}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
