import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, Code, Lightbulb, Users, TrendingUp, Rocket, Sparkles } from "lucide-react";
import { PublicNav } from "@/components/layout/public-nav";
import { Footer } from "@/components/layout/footer";

const USE_CASES = [
  {
    icon: Briefcase,
    title: "Business Strategy",
    subtitle: "For managers & leaders",
    desc: "Break down complex business hurdles like global expansion, marketing alignment, or organizational restructures into clear, actionable sub-problems.",
    examples: [
      "Launch a new product line in 6 months",
      "Expand into European markets",
      "Reduce overhead by 20%",
      "Improve customer retention",
    ],
    gradient: "from-indigo-500 to-indigo-600",
  },
  {
    icon: Code,
    title: "Software Engineering",
    subtitle: "For developers & technical leads",
    desc: "Deconstruct technical challenges, model scalable databases, plan microservice configurations, and audit codebase security.",
    examples: [
      "Migrate monolithic DB to Postgres",
      "Implement real-time collaboration",
      "Optimize query latency",
      "Build API redundancy",
    ],
    gradient: "from-emerald-500 to-emerald-600",
  },
  {
    icon: Lightbulb,
    title: "Product Management",
    subtitle: "For PMs & designers",
    desc: "Coordinate feature roadmaps, define onboarding milestones, track design improvements, and prioritize backlogs.",
    examples: [
      "Improve user onboarding flow",
      "Increase feature adoption by 30%",
      "Redesign mobile navigation",
      "Decrease churn rate",
    ],
    gradient: "from-amber-500 to-amber-600",
  },
  {
    icon: TrendingUp,
    title: "Growth Marketing",
    subtitle: "For growth teams",
    desc: "Structure multi-channel campaigns, map conversion funnels, track content budgets, and audit SEO performance.",
    examples: [
      "Multi-channel acquisition campaign",
      "Boost organic traffic by 50%",
      "Newsletter automation",
      "Audit funnel bottlenecks",
    ],
    gradient: "from-rose-500 to-rose-600",
  },
  {
    icon: Users,
    title: "Team Coordination",
    subtitle: "For managers & leads",
    desc: "Solve communication friction, establish operational rhythms, align remote policies, and reduce meeting overhead.",
    examples: [
      "Streamline weekly check-ins",
      "Adopt agile methodology",
      "Async documentation workflow",
      "Remote culture guidelines",
    ],
    gradient: "from-violet-500 to-purple-600",
  },
  {
    icon: Rocket,
    title: "Startup Acceleration",
    subtitle: "For founders & operators",
    desc: "Formulate MVP architecture, structure investor decks, prioritize features, and scale hiring plans.",
    examples: [
      "Build MVP in 90 days",
      "Seed fundraising pitch",
      "First 1,000 paid users",
      "Scale team from 5 to 20",
    ],
    gradient: "from-blue-500 to-blue-600",
  },
];

export default function UseCasesPage() {
  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden bg-background">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[850px] h-[550px] bg-gradient-radial from-primary/10 via-primary/5 to-transparent rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute bottom-[200px] left-[-10%] w-[400px] h-[400px] bg-gradient-radial from-primary/5 to-transparent rounded-full blur-3xl -z-10 pointer-events-none" />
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
              <Rocket className="h-3.5 w-3.5" />
              Target Workflows
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight">
              Real-World Use Cases
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground/80 max-w-2xl mx-auto leading-relaxed">
              Discover how leaders, engineers, and operators use NexSolve AI to dissect and resolve
              complex problems.
            </p>
          </div>
        </div>
      </section>

      <section className="py-6 pb-24">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
            {USE_CASES.map(({ icon: Icon, title, subtitle, desc, examples, gradient }) => (
              <Card
                key={title}
                className="group relative flex flex-col bg-card/50 border border-border/40 hover:border-primary/20 hover:shadow-sm transition-all duration-200 overflow-hidden press-lift"
              >
                <CardHeader>
                  <div
                    className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${gradient} text-white shadow-sm w-fit mb-4`}
                  >
                    <Icon className="h-5.5 w-5.5" />
                  </div>
                  <CardTitle className="text-lg font-bold group-hover:text-primary transition-colors">
                    {title}
                  </CardTitle>
                  <CardDescription className="text-xs font-semibold tracking-wide text-muted-foreground/60">
                    {subtitle}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-between space-y-5">
                  <p className="text-xs sm:text-sm text-muted-foreground/70 leading-relaxed">
                    {desc}
                  </p>
                  <div className="space-y-2.5 pt-4 border-t border-border/30">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground/50">
                      Examples
                    </p>
                    <ul className="space-y-1.5">
                      {examples.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs font-medium text-muted-foreground/60"
                        >
                          <Sparkles className="h-3 w-3 text-emerald-500 mt-0.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Case Study */}
      <section className="py-20 md:py-24 bg-muted/30 dark:bg-muted/5 border-y border-border/40 relative">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="text-center mb-12">
            <p className="text-sm font-bold text-primary uppercase tracking-widest mb-3">
              Case Study
            </p>
            <h2 className="text-3xl font-bold">Proven Results</h2>
          </div>
          <Card className="bg-card/50 border border-border/40 overflow-hidden relative shadow-sm">
            <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-indigo-500 via-primary to-emerald-500" />
            <CardContent className="p-8 md:p-10 space-y-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <span className="text-[10px] font-bold tracking-wider uppercase text-primary bg-primary/10 px-2.5 py-1 rounded">
                    The Challenge
                  </span>
                  <h3 className="text-lg font-bold pt-1">Rapid MVP Launch</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground/70 leading-relaxed">
                    TechStart, a B2B SaaS startup, needed to launch their core MVP in under 4 months
                    with a team of 5.
                  </p>
                </div>
                <div className="space-y-3">
                  <span className="text-[10px] font-bold tracking-wider uppercase text-emerald-600 bg-emerald-500/10 px-2.5 py-1 rounded">
                    The Solution
                  </span>
                  <h3 className="text-lg font-bold pt-1">AI Tree Decomposition</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground/70 leading-relaxed">
                    The system generated 47 sub-nodes mapping dependencies and actions, keeping the
                    entire team aligned.
                  </p>
                </div>
              </div>
              <div className="border-t border-border/30 pt-6 space-y-4">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground/50">
                  Outcomes
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  {[
                    { label: "Timeline", val: "-2 Weeks" },
                    { label: "Beta Signups", val: "500+" },
                    { label: "Seed Funding", val: "$2.0M" },
                    { label: "Productivity", val: "+40%" },
                  ].map(({ label, val }) => (
                    <div key={label} className="bg-card/40 border border-border/30 p-4 rounded-xl">
                      <div className="text-lg font-bold text-primary">{val}</div>
                      <div className="text-[10px] uppercase font-semibold text-muted-foreground/60">
                        {label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="pt-6 border-t border-border/30 bg-muted/20 p-5 rounded-xl">
                <p className="text-sm italic text-muted-foreground/70 leading-relaxed">
                  &ldquo;NexSolve transformed how we tackle complex problems. Instead of feeling
                  overwhelmed, we had a clear roadmap.&rdquo;
                </p>
                <p className="text-xs font-bold mt-3 text-foreground/80">
                  — Sarah Chen, CEO of TechStart
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="bg-gradient-to-br from-indigo-600 to-violet-700 text-white rounded-2xl p-12 text-center shadow-xl border border-indigo-500/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">
              Ready to Resolve Your Challenges?
            </h2>
            <p className="text-sm md:text-base mb-8 opacity-85 max-w-xl mx-auto leading-relaxed">
              Get started with multi-provider AI solutions for free.
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/auth/signup">
                <Button
                  size="lg"
                  className="bg-white text-indigo-600 hover:bg-white/95 font-bold cursor-pointer h-12 px-8"
                >
                  Get Started Free
                </Button>
              </Link>
              <Link href="/contact">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/20 hover:border-white/40 text-white hover:bg-white/10 h-12 px-8 cursor-pointer"
                >
                  Talk to Sales
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
