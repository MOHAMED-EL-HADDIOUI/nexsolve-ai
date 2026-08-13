import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Brain,
  Zap,
  Users,
  BarChart3,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  Cpu,
  Workflow,
  MessageSquare,
  Layers,
} from "lucide-react";
import { PublicNav } from "@/components/layout/public-nav";
import { Footer } from "@/components/layout/footer";

const FEATURE_LIST = [
  {
    icon: Brain,
    title: "AI-Powered Decomposition",
    description:
      "Our core engine parses your text to instantly create visual hierarchy decomposition trees mapping obstacles and root causes.",
    bullets: ["Recursive tree traversal", "Sub-node decomposition", "Adjustable details level"],
    gradient: "from-indigo-500 to-indigo-600",
  },
  {
    icon: Zap,
    title: "Multi-Model Solutions",
    description:
      "Compare generated solutions across Anthropic, OpenAI, and Google Gemini simultaneously to select optimal choices.",
    bullets: [
      "Provider failover redundancy",
      "Contextual system prompts",
      "Budget estimation calculations",
    ],
    gradient: "from-emerald-500 to-emerald-600",
  },
  {
    icon: Users,
    title: "Real-Time Collaboration",
    description:
      "Empower your product and engineering departments to modify problem trees and view live updates instantly.",
    bullets: [
      "Role-based access credentials",
      "Interactive message comments",
      "Team billing integration",
    ],
    gradient: "from-amber-500 to-amber-600",
  },
  {
    icon: BarChart3,
    title: "Resolution Metrics",
    description:
      "Track problem node completion ratios, analyze time-to-solution stats, and detect operational bottlenecks.",
    bullets: [
      "Interactive progress trackers",
      "Export to PDF or Markdown",
      "Historical status logs",
    ],
    gradient: "from-rose-500 to-rose-600",
  },
  {
    icon: Shield,
    title: "Enterprise Protection",
    description:
      "Keep all custom configurations, prompts, and attachments safe with industrial encryption and web security.",
    bullets: [
      "Encrypted credential storage",
      "Safe outbound webhook SSRF filters",
      "SOC 2 aligned infrastructure",
    ],
    gradient: "from-violet-500 to-purple-600",
  },
  {
    icon: Target,
    title: "Dynamic Goal Tracking",
    description:
      "Align your team objectives to specific node milestones to track progress directly from the central dashboard.",
    bullets: ["Deadlines and notifications", "Custom goal assignments", "Status transitions logs"],
    gradient: "from-blue-500 to-blue-600",
  },
];

export default function FeaturesPage() {
  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden bg-background">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[850px] h-[550px] bg-gradient-radial from-primary/10 via-primary/5 to-transparent rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute bottom-[400px] right-[-10%] w-[500px] h-[500px] bg-gradient-radial from-primary/5 to-transparent rounded-full blur-3xl -z-10 pointer-events-none" />
      <div
        className="absolute inset-0 opacity-[0.03] dark:opacity-[0.02] -z-20 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)`,
          backgroundSize: "32px 32px",
        }}
      />

      <PublicNav />

      <section className="relative pt-16 pb-12 md:pt-24 md:pb-16 lg:pt-32 lg:pb-20">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="text-center mb-16 animate-fade-up space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 dark:bg-primary/20 border border-primary/20 text-xs font-semibold tracking-wide text-primary uppercase select-none">
              <Workflow className="h-3.5 w-3.5" />
              Comprehensive Toolset
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight">
              Powerful Features for Teams
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground/80 max-w-2xl mx-auto leading-relaxed">
              Everything you need to map workspace complexities, collaborate in real time, and
              generate model responses securely.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 pb-24">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
            {FEATURE_LIST.map(({ icon: Icon, title, description, bullets, gradient }) => (
              <Card
                key={title}
                className="group relative flex flex-col bg-card/50 backdrop-blur-sm border border-border/40 hover:border-primary/20 hover:shadow-sm transition-all duration-200 overflow-hidden"
              >
                <CardHeader>
                  <div
                    className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${gradient} text-white shadow-sm w-fit mb-4`}
                  >
                    <Icon className="h-5.5 w-5.5" />
                  </div>
                  <CardTitle className="text-lg font-bold group-hover:text-primary transition-colors duration-200">
                    {title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-between space-y-5">
                  <p className="text-sm text-muted-foreground/70 leading-relaxed">{description}</p>
                  <ul className="space-y-2 pt-4 border-t border-border/30">
                    {bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-center gap-2 text-xs font-medium text-muted-foreground/60"
                      >
                        <Sparkles className="h-3 w-3 text-emerald-500 shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-24 bg-muted/30 dark:bg-muted/5 border-y border-border/40 relative">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="text-center mb-12">
            <p className="text-sm font-bold text-primary uppercase tracking-widest mb-3">
              Integrations
            </p>
            <h2 className="text-3xl font-bold">Seamless Platform Connections</h2>
            <p className="text-muted-foreground/70 max-w-xl mx-auto mt-2 text-sm">
              Link your workspace to critical team channels and documentation logs without leaving
              the app.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-5xl mx-auto stagger-children">
            {[
              {
                title: "Slack Updates",
                desc: "Push node status updates and decomposition reports to Slack.",
                icon: MessageSquare,
              },
              {
                title: "Notion Sync",
                desc: "Export solutions markdown summaries directly to databases.",
                icon: Layers,
              },
              {
                title: "Jira Syncing",
                desc: "Create development tickets from sub-problem items.",
                icon: Cpu,
              },
              {
                title: "Custom Webhooks",
                desc: "Trigger external workflows via secure outbound triggers.",
                icon: Workflow,
              },
            ].map(({ title, desc, icon: Icon }) => (
              <div
                key={title}
                className="bg-card/40 border border-border/40 rounded-xl p-5 hover:border-primary/20 hover:shadow-sm transition-all duration-200"
              >
                <div className="p-2 bg-primary/10 rounded-lg w-fit mb-3.5">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-bold text-sm mb-1.5">{title}</h3>
                <p className="text-xs text-muted-foreground/70 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 p-12 md:p-16 text-center shadow-xl border border-indigo-500/20">
            <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            <div className="relative z-10 space-y-5">
              <TrendingUp className="h-10 w-10 mx-auto text-emerald-400" />
              <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                Supercharge Your Resolutions
              </h2>
              <p className="text-base text-white/80 max-w-xl mx-auto leading-relaxed">
                Start with our free tier and expand as your demands grow.
              </p>
              <div className="flex gap-4 justify-center pt-2">
                <Link href="/auth/signup">
                  <Button
                    size="lg"
                    className="bg-white text-indigo-600 hover:bg-white/95 font-bold cursor-pointer h-12 px-8"
                  >
                    Start Trial Free
                  </Button>
                </Link>
                <Link href="/pricing">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/20 hover:border-white/40 text-white hover:bg-white/10 h-12 px-8 cursor-pointer"
                  >
                    View Pricing
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
