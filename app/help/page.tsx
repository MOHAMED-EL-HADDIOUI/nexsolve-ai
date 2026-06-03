import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, HelpCircle, BookOpen, Video, MessageSquare, FileText, Headphones, Sparkles, ChevronRight } from "lucide-react";
import { PublicNav } from "@/components/public-nav";
import { Footer } from "@/components/footer";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const HELP_CARDS = [
  {
    icon: BookOpen,
    title: "Getting Started",
    desc: "Learn the basics of problem tree decomposition",
    href: "#getting-started",
    actionText: "Read Guide",
  },
  {
    icon: Video,
    title: "Video Tutorials",
    desc: "Watch step-by-step resolution walkthroughs",
    href: "#",
    actionText: "Watch Videos",
  },
  {
    icon: MessageSquare,
    title: "Contact Support",
    desc: "Receive technical help from our engineer queue",
    href: "/contact",
    actionText: "Contact Us",
  },
];

export default function HelpPage() {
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

      {/* ── Help Hero ── */}
      <section className="relative pt-16 pb-12 md:pt-24 md:pb-16 lg:pt-32 lg:pb-20">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="text-center mb-16 animate-fade-up space-y-4">
            <div className="inline-flex items-center gap-2.5 px-4.5 py-2 rounded-full bg-primary/10 dark:bg-primary/20 border border-primary/20 text-xs font-semibold tracking-wide text-primary uppercase select-none">
              <Headphones className="h-3.5 w-3.5 animate-pulse" />
              Help & Resource center
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight font-mono">
              How Can We Help?
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Find answers to operational questions, learn core workspace settings, and connect with technical support.
            </p>
          </div>
        </div>
      </section>

      {/* ── Support Hub Cards ── */}
      <section className="py-6">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto mb-20 stagger-children">
            {HELP_CARDS.map(({ icon: Icon, title, desc, href, actionText }) => (
              <Card
                key={title}
                className="group relative flex flex-col bg-card/60 backdrop-blur-sm border border-border/40 hover:border-primary/20 hover:shadow-md transition-all duration-300 cursor-pointer overflow-hidden transform hover:scale-[1.01]"
              >
                <CardHeader>
                  <div className="p-3 bg-primary/10 rounded-xl w-fit mb-4 group-hover:bg-primary/25 transition-colors">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-lg font-bold font-mono">{title}</CardTitle>
                  <CardDescription className="text-xs text-muted-foreground">{desc}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-end">
                  <Link href={href} className="block w-full">
                    <Button variant="outline" className="w-full text-xs font-semibold h-9.5 cursor-pointer">
                      {actionText} →
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── Refined Accordion FAQ ── */}
      <section id="getting-started" className="py-20 bg-muted/30 dark:bg-muted/5 border-y border-border/40 relative">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="text-center mb-16">
            <p className="text-sm font-bold text-primary uppercase tracking-widest mb-3 font-mono">
              FAQ
            </p>
            <h2 className="text-3xl font-bold font-mono">Frequently Asked Questions</h2>
          </div>

          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="space-y-4">
              <AccordionItem value="item-1" className="bg-card/60 backdrop-blur-sm border border-border/40 rounded-2xl px-6 py-1 hover:border-primary/20 transition-all duration-300">
                <AccordionTrigger className="text-left font-mono font-bold text-sm sm:text-base hover:text-primary transition-colors py-4">
                  How do I create and decompose my first problem tree?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-4 pt-2">
                  <ol className="list-decimal list-inside space-y-2 mt-2 font-medium">
                    <li>Sign in and navigate to your central Dashboard.</li>
                    <li>Click the <span className="font-bold text-foreground">"New Problem"</span> action button.</li>
                    <li>Detail the roadblock title, parameters, and budget override rules.</li>
                    <li>Press "Create & Decompose" to trigger the multi-provider pipeline.</li>
                    <li>The AI will traverse dependencies and output a structured resolution tree in seconds.</li>
                  </ol>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-2" className="bg-card/60 backdrop-blur-sm border border-border/40 rounded-2xl px-6 py-1 hover:border-primary/20 transition-all duration-300">
                <AccordionTrigger className="text-left font-mono font-bold text-sm sm:text-base hover:text-primary transition-colors py-4">
                  How does the AI decomposition algorithm work?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-4 pt-2">
                  Our core engine parses your natural language input, splits goals from constraints, and runs recursive model evaluations. It defines primary sub-problems and aligns them to targeted solutions.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-3" className="bg-card/60 backdrop-blur-sm border border-border/40 rounded-2xl px-6 py-1 hover:border-primary/20 transition-all duration-300">
                <AccordionTrigger className="text-left font-mono font-bold text-sm sm:text-base hover:text-primary transition-colors py-4">
                  Can I edit the generated problem subnodes manually?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-4 pt-2">
                  Yes. Collaborators with <span className="font-bold text-foreground">write</span> authorization can modify problem titles, alter status parameters, append comments, or request solution regenerations.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-4" className="bg-card/60 backdrop-blur-sm border border-border/40 rounded-2xl px-6 py-1 hover:border-primary/20 transition-all duration-300">
                <AccordionTrigger className="text-left font-mono font-bold text-sm sm:text-base hover:text-primary transition-colors py-4">
                  How are solution action plans generated?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-4 pt-2">
                  When you select any subnode in your problem tree workspace and click "Generate Solution", our system pulls context from parent and sibling nodes, executes the AI completion via stream (SSE), and saves the markdown outputs.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-5" className="bg-card/60 backdrop-blur-sm border border-border/40 rounded-2xl px-6 py-1 hover:border-primary/20 transition-all duration-300">
                <AccordionTrigger className="text-left font-mono font-bold text-sm sm:text-base hover:text-primary transition-colors py-4">
                  What are the differences in limit parameters between plans?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-4 pt-2">
                  <div className="space-y-2 mt-2 font-medium">
                    <p>
                      <strong className="text-foreground">Free Tier:</strong> 3 problems per month, basic AI completions, standard PDF/Markdown exports.
                    </p>
                    <p>
                      <strong className="text-foreground">Pro Tier ($19/mo):</strong> Unlimited workspaces, file attachments, priority model queues, and iterative chat history.
                    </p>
                    <p>
                      <strong className="text-foreground">Enterprise Tier ($99/mo):</strong> All Pro features plus shared team spaces, API credentials, and webhooks integration.
                    </p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-6" className="bg-card/60 backdrop-blur-sm border border-border/40 rounded-2xl px-6 py-1 hover:border-primary/20 transition-all duration-300">
                <AccordionTrigger className="text-left font-mono font-bold text-sm sm:text-base hover:text-primary transition-colors py-4">
                  How secure is my proprietary data?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-4 pt-2">
                  We use AES-256-GCM encryption for credentials and custom models, and SSL/TLS channels for all traffic. Webhooks use localhost SSRF shields, and your files are never used to train external models.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </section>

      {/* ── Additional Resources ── */}
      <section className="py-20 bg-background">
        <div className="container mx-auto max-w-5xl px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold font-mono mb-4">Additional Resources</h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Explore developers guides and product document logs to learn more.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto stagger-children">
            <Card className="bg-card/60 backdrop-blur-sm border border-border/40 hover:border-primary/20 hover:shadow-md transition-all duration-300 cursor-pointer transform hover:scale-[1.01]">
              <CardHeader>
                <FileText className="h-10 w-10 text-primary mb-4" />
                <CardTitle className="text-lg font-bold font-mono">Documentation</CardTitle>
                <CardDescription className="text-xs">
                  Detailed developer API setup guides and settings specifications.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full text-xs font-semibold h-9.5 cursor-pointer">
                  Browse Docs
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-card/60 backdrop-blur-sm border border-border/40 hover:border-primary/20 hover:shadow-md transition-all duration-300 cursor-pointer transform hover:scale-[1.01]">
              <CardHeader>
                <MessageSquare className="h-10 w-10 text-primary mb-4" />
                <CardTitle className="text-lg font-bold font-mono">Community Forums</CardTitle>
                <CardDescription className="text-xs">
                  Share custom problem templates and exchange strategies with leaders.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full text-xs font-semibold h-9.5 cursor-pointer">
                  Join Community
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ── Final Support CTA ── */}
      <section className="py-20 bg-muted/30 dark:bg-muted/5 border-t border-border/40">
        <div className="container mx-auto max-w-2xl px-4 text-center space-y-6">
          <h2 className="text-3xl font-bold font-mono tracking-tight">Still Have Questions?</h2>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-md mx-auto">
            Our support queue is open 24/7. Submit your query directly and we will respond within 24 hours.
          </p>
          <Link href="/contact" className="inline-block">
            <Button size="lg" className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-bold cursor-pointer h-12 px-8">
              Contact Support Queue
              <ChevronRight className="ml-1.5 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
