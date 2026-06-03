import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, Briefcase, Code, Lightbulb, Users, TrendingUp, Target, Rocket, Sparkles } from "lucide-react";
import { PublicNav } from "@/components/public-nav";
import { Footer } from "@/components/footer";

const USE_CASES = [
  {
    icon: Briefcase,
    title: "Business Strategy",
    subtitle: "For managers & operational leaders",
    desc: "Break down complex business hurdles like global expansion, marketing alignments, or organizational restructures into clear, actionable sub-problems.",
    examples: [
      "Launch a new target product line in 6 months",
      "Expand operations into European markets",
      "Reduce department overhead by 20% budget",
      "Improve customer monthly retention rate",
    ],
    gradient: "from-indigo-500 to-indigo-600",
    bgGlow: "bg-indigo-500/10",
  },
  {
    icon: Code,
    title: "Software Engineering",
    subtitle: "For developers & technical leaders",
    desc: "Deconstruct technical challenges, model scalable databases, plan microservice configurations, and audit codebase security policies.",
    examples: [
      "Migrate monolithic database to Postgres scale",
      "Implement socket-based collaborative features",
      "Optimize Redis query latency metrics",
      "Build a budget-conscious API redundancy logic",
    ],
    gradient: "from-emerald-500 to-emerald-600",
    bgGlow: "bg-emerald-500/10",
  },
  {
    icon: Lightbulb,
    title: "Product Management",
    subtitle: "For managers & UX designers",
    desc: "Coordinate feature roadmaps, define user onboarding milestones, track layout design improvements, and prioritize backlogs.",
    examples: [
      "Improve SaaS user onboarding steps walkthrough",
      "Increase customer core feature adoption by 30%",
      "Redesign mobile workspace navigation options",
      "Decrease user churn rates within active workspaces",
    ],
    gradient: "from-amber-500 to-amber-600",
    bgGlow: "bg-amber-500/10",
  },
  {
    icon: TrendingUp,
    title: "Growth Marketing",
    subtitle: "For growth hackers & marketing leaders",
    desc: "Structure multi-channel campaigns, map conversion funnels, track content budgets, and audit SEO traffic parameters.",
    examples: [
      "Launch a multi-channel digital acquisition campaign",
      "Boost organic search traffic by 50% using docs",
      "Establish newsletter automation sequences",
      "Audit funnel bottlenecks on checkout pages",
    ],
    gradient: "from-rose-500 to-rose-600",
    bgGlow: "bg-rose-500/10",
  },
  {
    icon: Users,
    title: "Team Coordination",
    subtitle: "For managers & department leads",
    desc: "Solve communication friction, establish operational review sprints, align remote working policies, and reduce meeting overheads.",
    examples: [
      "Streamline team weekly check-in sessions",
      "Adopt dynamic agile methodology framework",
      "Establish async documentation sharing queue",
      "Build remote department culture guidelines",
    ],
    gradient: "from-violet-500 to-purple-600",
    bgGlow: "bg-violet-500/10",
  },
  {
    icon: Rocket,
    title: "Startup Acceleration",
    subtitle: "For founders & early operators",
    desc: "Formulate MVP architectures, structure fundraising investor decks, prioritize initial features, and scale hiring models.",
    examples: [
      "Build and launch core MVP in 90 days",
      "Coordinate Seed funding investor pitches",
      "Acquire first 1,000 paid user subscriptions",
      "Scale engineering team size from 5 to 20",
    ],
    gradient: "from-blue-500 to-blue-600",
    bgGlow: "bg-blue-500/10",
  },
];

export default function UseCasesPage() {
  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden bg-background">
      {/* Background blobs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[850px] h-[550px] bg-gradient-radial from-primary/10 via-primary/5 to-transparent rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute bottom-[200px] left-[-10%] w-[400px] h-[400px] bg-gradient-radial from-primary/5 to-transparent rounded-full blur-3xl -z-10 pointer-events-none" />

      {/* Global dot grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03] dark:opacity-[0.02] -z-20 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)`,
          backgroundSize: "32px 32px",
        }}
      />

      <PublicNav />

      {/* ── Use Cases Hero ── */}
      <section className="relative pt-16 pb-12 md:pt-24 md:pb-16 lg:pt-32 lg:pb-20">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="text-center mb-16 animate-fade-up space-y-4">
            <div className="inline-flex items-center gap-2.5 px-4.5 py-2 rounded-full bg-primary/10 dark:bg-primary/20 border border-primary/20 text-xs font-semibold tracking-wide text-primary uppercase select-none">
              <Rocket className="h-3.5 w-3.5" />
              Target Workflows
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight font-mono">
              Real-World Use Cases
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Discover how strategic consultants, product leads, and software engineers utilize NexSolve AI to dissect and resolve roadmap issues.
            </p>
          </div>
        </div>
      </section>

      {/* ── Use Cases Cards Grid ── */}
      <section className="py-6 pb-24">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 stagger-children">
            {USE_CASES.map(({ icon: Icon, title, subtitle, desc, examples, gradient, bgGlow }) => (
              <Card
                key={title}
                className="group relative flex flex-col bg-card/60 backdrop-blur-sm border border-border/40 hover:border-primary/20 hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden transform hover:-translate-y-1"
              >
                {/* Visual card glow backing */}
                <div className={`absolute -bottom-10 -right-10 w-24 h-24 ${bgGlow} rounded-full blur-2xl group-hover:scale-150 transition-all duration-500`} />

                <CardHeader>
                  <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${gradient} text-white shadow-md w-fit mb-4.5`}>
                    <Icon className="h-5.5 w-5.5" />
                  </div>
                  <CardTitle className="text-lg font-bold font-mono group-hover:text-primary transition-colors duration-200">
                    {title}
                  </CardTitle>
                  <CardDescription className="text-xs font-semibold tracking-wide text-muted-foreground font-mono">{subtitle}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-between space-y-6">
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {desc}
                  </p>
                  <div className="space-y-2.5 pt-4 border-t border-border/40">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground/60 font-mono">Example Problem Trees</p>
                    <ul className="space-y-1.5">
                      {examples.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-xs font-semibold text-muted-foreground font-mono">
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

      {/* ── Success Story Case Study ── */}
      <section className="py-20 md:py-24 bg-muted/30 dark:bg-muted/5 border-y border-border/40 relative">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="text-center mb-16">
            <p className="text-sm font-bold text-primary uppercase tracking-widest mb-3 font-mono">
              Case Study
            </p>
            <h2 className="text-3xl font-bold font-mono">Proven Team Performance</h2>
          </div>

          <Card className="bg-card/60 backdrop-blur-sm border border-border/40 overflow-hidden relative shadow-lg">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 via-primary to-emerald-500" />
            <CardContent className="p-8 md:p-10 space-y-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold tracking-wider uppercase text-primary font-mono bg-primary/10 px-2.5 py-1 rounded">The Roadblock</span>
                    <h3 className="text-lg font-bold font-mono pt-1">Rapid Launch Scaling</h3>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    TechStart, a B2B SaaS startup, was tasked to compile and launch their core product MVP in under 4 months. With 5 builders, coordinating engineering releases, landing campaigns, and client demo pitches created severe project overhead.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold tracking-wider uppercase text-emerald-500 font-mono bg-emerald-500/10 px-2.5 py-1 rounded">The AI Solution</span>
                    <h3 className="text-lg font-bold font-mono pt-1">Visual Tree Decompositions</h3>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    By feeding their roadmap goals to NexSolve AI, the system automatically generated 47 subnodes, mapping dependencies and actions. This structured dashboard kept task tracking visible.
                  </p>
                </div>
              </div>

              <div className="border-t border-border/40 pt-6 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono">Strategic Outcomes</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  {[
                    { label: "MVP Timeline", val: "-2 Weeks" },
                    { label: "Beta Signups", val: "500+" },
                    { label: "Seed Funding", val: "$2.0M" },
                    { label: "Productivity", val: "+40%" },
                  ].map(({ label, val }) => (
                    <div key={label} className="bg-card/60 border border-border/40 p-4 rounded-xl">
                      <div className="text-lg font-bold font-mono text-primary">{val}</div>
                      <div className="text-[10px] uppercase font-semibold text-muted-foreground">{label}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-border/40 bg-muted/20 dark:bg-muted/10 p-5 rounded-2xl">
                <p className="text-sm italic text-muted-foreground leading-relaxed">
                  "NexSolve transformed how we resolve complex problems. Instead of feeling overwhelmed by our launch deadlines, we had a clear, structured roadmap for every challenge."
                </p>
                <div className="text-xs font-bold font-mono mt-3 text-foreground/80">
                  — Sarah Chen, CEO of TechStart
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* ── Conversion CTA Section ── */}
      <section className="py-20">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="bg-gradient-to-br from-indigo-600 to-violet-700 text-white rounded-3xl p-12 text-center shadow-xl border border-indigo-500/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

            <h2 className="text-3xl md:text-4xl font-bold mb-4 font-mono tracking-tight">Ready to Resolve Your Hurdles?</h2>
            <p className="text-sm md:text-base mb-8 opacity-85 max-w-xl mx-auto leading-relaxed">
              Acquire access to advanced multi-provider solutions. Map strategic trees and speed up your team's velocity.
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/auth/signup">
                <Button size="lg" className="bg-white text-indigo-600 hover:bg-white/95 font-bold cursor-pointer h-12 px-8">
                  Get Started Free
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline" className="border-white/20 hover:border-white/40 text-white hover:bg-white/10 h-12 px-8 cursor-pointer">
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
