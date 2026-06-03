import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PricingCta } from "@/components/pricing-cta";
import { getVariantAndTrack } from "@/lib/ab-test";
import { PublicNav } from "@/components/public-nav";
import { Footer } from "@/components/footer";
import { Sparkles, HelpCircle } from "lucide-react";

const PLANS = [
  {
    name: "Free",
    price: { monthly: "$0", annual: "$0" },
    priceId: { monthly: null, annual: null },
    description: "Perfect for testing NexSolve AI capabilities",
    features: [
      "3 problems per month",
      "AI problem decomposition tree",
      "Standard solutions generator",
      "Community support access",
    ],
    popular: false,
    tier: null,
  },
  {
    name: "Pro",
    price: { monthly: "$19", annual: "$15" },
    priceId: {
      monthly: process.env.STRIPE_PRICE_ID_PRO,
      annual: process.env.STRIPE_PRICE_ID_PRO_ANNUAL,
    },
    description: "For professionals who solve complex challenges",
    features: [
      "Unlimited problem workspaces",
      "Advanced Claude/GPT analysis",
      "Real-time token streaming",
      "File attachments support",
      "Iterative AI workspace chat",
      "Comprehensive solution history",
      "Priority customer support",
    ],
    popular: true,
    tier: "PRO",
  },
  {
    name: "Enterprise",
    price: { monthly: "$99", annual: "$79" },
    priceId: {
      monthly: process.env.STRIPE_PRICE_ID_ENTERPRISE,
      annual: process.env.STRIPE_PRICE_ID_ENTERPRISE_ANNUAL,
    },
    description: "For startups, departments, and scaling teams",
    features: [
      "Everything included in Pro",
      "Shared collaborative workspaces",
      "Real-time team synchronization",
      "Custom system prompt settings",
      "Developer API credentials",
      "Secure webhook logs",
      "Dedicated account engineer",
    ],
    popular: false,
    tier: "ENTERPRISE",
  },
];

const FAQ = [
  {
    q: "Can I change plans or billing cycles later?",
    a: "Yes. You can upgrade, downgrade, or switch between monthly and annual plans at any time in your dashboard settings. Upgrades apply immediately; downgrades are prorated.",
  },
  {
    q: "What payment systems do you support?",
    a: "We support all major credit cards and digital wallets worldwide securely using Stripe encryption.",
  },
  {
    q: "Is there a trial period on premium tiers?",
    a: "Our free tier provides 3 problems per month indefinitely. This gives you plenty of capability to evaluate the AI decomposition engine before upgrading.",
  },
  {
    q: "How safe is my workspace data and source files?",
    a: "All database columns containing credentials, prompts, or API keys are encrypted at rest. Network channels use TLS 1.3 encryption. Your data is never used to train models.",
  },
];

export default async function PricingPage() {
  const session = await getServerSession(authOptions);
  const freeCtaVariant = await getVariantAndTrack(
    "pricing_cta_copy",
    session?.user?.id
  );

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-background">
      {/* Visual background decorations */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-radial from-primary/10 via-primary/5 to-transparent rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute bottom-[200px] left-[-10%] w-[400px] h-[400px] bg-gradient-radial from-emerald-500/5 to-transparent rounded-full blur-3xl -z-10 pointer-events-none" />

      {/* Global dot grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03] dark:opacity-[0.02] -z-20 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)`,
          backgroundSize: "32px 32px",
        }}
      />

      <PublicNav />

      {/* ── Pricing Hero ── */}
      <section className="relative pt-16 pb-12 md:pt-24 md:pb-16 lg:pt-32 lg:pb-20">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="text-center mb-16 animate-fade-up space-y-4">
            <div className="inline-flex items-center gap-2.5 px-4.5 py-2 rounded-full bg-primary/10 dark:bg-primary/20 border border-primary/20 text-xs font-semibold tracking-wide text-primary uppercase select-none">
              <Sparkles className="h-3.5 w-3.5" />
              Flexible Subscription Options
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight font-mono">
              Simple, Transparent Pricing
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Find the perfect plan to boost your problem-solving velocity. Upgrade or downgrade seamlessly as your demands change.
            </p>
          </div>

          {/* Pricing CTA Widget */}
          <PricingCta
            plans={PLANS}
            isLoggedIn={!!session}
            freeCtaVariant={freeCtaVariant}
          />

          <div className="mt-16 text-center space-y-2.5 animate-fade-in text-xs sm:text-sm text-muted-foreground">
            <p>All premium tiers come with a 14-day money-back guarantee.</p>
            <p>
              Looking for custom volume pricing?{" "}
              <a
                href="mailto:sales@nexsolve.ai"
                className="text-primary hover:underline font-semibold cursor-pointer"
              >
                Contact our sales team
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* ── Redesigned FAQ Accordion ── */}
      <section className="py-20 md:py-24 bg-muted/30 dark:bg-muted/5 border-t border-border/40">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="text-center mb-16">
            <p className="text-sm font-bold text-primary uppercase tracking-widest mb-3 font-mono">
              Faq
            </p>
            <h2 className="text-3xl font-bold font-mono">Common Questions</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6 stagger-children">
            {FAQ.map(({ q, a }) => (
              <div
                key={q}
                className="bg-card/60 backdrop-blur-sm border border-border/40 rounded-2xl p-6.5 hover:border-primary/20 hover:shadow-md transition-all duration-300 transform hover:scale-[1.01] cursor-pointer"
              >
                <h3 className="font-bold font-mono flex items-start gap-2.5 mb-2.5">
                  <HelpCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span>{q}</span>
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed pl-7.5">
                  {a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
