import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, Target, Users, Zap, Heart, Globe, Milestone, ChevronRight, Activity } from "lucide-react";
import { PublicNav } from "@/components/public-nav";
import { Footer } from "@/components/footer";

const MISSION_CARDS = [
  {
    icon: Target,
    title: "Our Vision",
    description: "A world where complex technical and business problems are no longer barriers to execution, but clear launchpads for rapid innovation.",
  },
  {
    icon: Heart,
    title: "Our Core Values",
    description: "Innovation, transparency, security, and developer-first design guide our features and model pipeline configurations.",
  },
  {
    icon: Globe,
    title: "Our Global Impact",
    description: "Providing thousands of startup founders, department engineers, and consultants the tools to dissect complex issues daily.",
  },
];

const DEPARTMENTS = [
  {
    icon: Users,
    title: "Engineering",
    description: "Building resilient distributed queue engines, secure HEX credentials storage pipelines, and real-time socket events.",
  },
  {
    icon: Brain,
    title: "AI Research",
    description: "Configuring multi-provider models, custom tokens pricing, fallback policies, and optimization systems.",
  },
  {
    icon: Zap,
    title: "Product & UI/UX",
    description: "Tuning workspace ergonomics, graph rendering performance, loading skeletons, and interactive dark modes.",
  },
];

export default function AboutPage() {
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

      {/* ── About Hero ── */}
      <section className="relative pt-16 pb-12 md:pt-24 md:pb-16 lg:pt-32 lg:pb-20">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="text-center mb-16 animate-fade-up space-y-4">
            <div className="inline-flex items-center gap-2.5 px-4.5 py-2 rounded-full bg-primary/10 dark:bg-primary/20 border border-primary/20 text-xs font-semibold tracking-wide text-primary uppercase select-none">
              <Milestone className="h-3.5 w-3.5" />
              Company Background
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight font-mono">
              About NexSolve AI
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              We are on a mission to democratize advanced problem decomposition, making strategic resolution workflows accessible to every scaling team.
            </p>
          </div>
        </div>
      </section>

      {/* ── Mission & Vision Cards ── */}
      <section className="py-12">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="grid md:grid-cols-3 gap-8 stagger-children">
            {MISSION_CARDS.map(({ icon: Icon, title, description }) => (
              <Card
                key={title}
                className="bg-card/60 backdrop-blur-sm border border-border/40 hover:border-primary/20 hover:shadow-md transition-all duration-300 cursor-pointer transform hover:scale-[1.01]"
              >
                <CardHeader>
                  <div className="p-3 bg-primary/10 rounded-xl w-fit mb-4">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-lg font-bold font-mono">{title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── Our Story Timeline ── */}
      <section className="py-20 md:py-24 bg-muted/30 dark:bg-muted/5 border-y border-border/40 relative">
        <div className="container mx-auto max-w-3xl px-4">
          <h2 className="text-3xl font-bold mb-8 text-center font-mono">Our Story</h2>
          <div className="space-y-8 text-sm sm:text-base text-muted-foreground leading-relaxed">
            <p>
              NexSolve AI was founded on a simple principle: success is not determined by raw IQ alone, but by a team's systematic ability to deconstruct heavy roadmap items into actionable, byte-sized components.
            </p>
            <p>
              With the explosion of large language models, we realized we could package complex engineering structures and strategic trees into an intuitive workspace. No expensive consultants or manual mapping blocks required.
            </p>
            <p>
              Today, NexSolve supports thousands of builders across different timezones, resolving complex issues, analyzing model responses, and collaborating securely.
            </p>
            <div className="p-5 border border-primary/25 bg-primary/5 rounded-2xl text-foreground font-semibold flex items-start gap-3.5">
              <Activity className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <span>We're committed to constant iterations, expanding failover capabilities, and streamlining AI intelligence workspace pipelines.</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Simulated Metrics Showcase ── */}
      <section className="py-20 bg-background">
        <div className="container mx-auto max-w-5xl px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center stagger-children">
            {[
              { label: "Active Workspaces", val: "10K+" },
              { label: "Problems Solved", val: "50K+" },
              { label: "Client Satisfaction", val: "99.2%" },
              { label: "Decompositions/sec", val: "350+" },
            ].map(({ label, val }) => (
              <div key={label} className="bg-card/40 border border-border/40 rounded-2xl p-6.5 hover:border-primary/20 hover:shadow-md transition-all duration-300 transform hover:scale-[1.01] cursor-pointer">
                <div className="text-3xl sm:text-4xl font-extrabold text-primary mb-2 font-mono tracking-tight">{val}</div>
                <div className="text-xs uppercase font-bold tracking-wider text-muted-foreground">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Built by Solvers Section ── */}
      <section className="py-20 md:py-24 bg-muted/30 dark:bg-muted/5 border-t border-border/40">
        <div className="container mx-auto max-w-5xl px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold font-mono">Built by Problem Solvers</h2>
            <p className="text-muted-foreground max-w-xl mx-auto mt-2 text-sm">
              Our engineering and design teams combine background knowledge in artificial intelligence systems and workflow interface architecture.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 stagger-children">
            {DEPARTMENTS.map(({ icon: Icon, title, description }) => (
              <Card
                key={title}
                className="bg-card/60 backdrop-blur-sm border border-border/40 hover:border-primary/20 hover:shadow-md transition-all duration-300 cursor-pointer overflow-hidden transform hover:scale-[1.01]"
              >
                <CardHeader className="text-center pb-2">
                  <div className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 border border-primary/5">
                    <Icon className="h-10 w-10 text-primary animate-pulse" />
                  </div>
                  <CardTitle className="text-lg font-bold font-mono">{title}</CardTitle>
                </CardHeader>
                <CardContent className="text-center text-sm text-muted-foreground leading-relaxed">
                  <p>{description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── Community Conversion CTA ── */}
      <section className="py-20">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="bg-gradient-to-br from-indigo-600 to-violet-700 text-white rounded-3xl p-12 text-center shadow-xl border border-indigo-500/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

            <h2 className="text-3xl md:text-4xl font-bold mb-4 font-mono tracking-tight">Join Our Scaling Community</h2>
            <p className="text-sm md:text-base mb-8 opacity-85 max-w-xl mx-auto leading-relaxed">
              Start structuring your team's roadmap and decomposing roadblocks today. No setup hurdles or billing cards required to start.
            </p>
            <Link href="/auth/signup">
              <Button size="lg" className="bg-white text-indigo-600 hover:bg-white/95 font-bold cursor-pointer h-12 px-8">
                Get Started Free
                <ChevronRight className="ml-1.5 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
