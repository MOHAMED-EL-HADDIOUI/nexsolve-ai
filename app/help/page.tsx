import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Video, MessageSquare, FileText, Headphones, ChevronRight } from "lucide-react";
import { PublicNav } from "@/components/layout/public-nav";
import { Footer } from "@/components/layout/footer";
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
    desc: "Technical help from our team",
    href: "/contact",
    actionText: "Contact Us",
  },
];

export default function HelpPage() {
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
              <Headphones className="h-3.5 w-3.5" />
              Help Center
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight">
              How Can We Help?
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground/80 max-w-2xl mx-auto leading-relaxed">
              Find answers, learn core workflows, and connect with support.
            </p>
          </div>
        </div>
      </section>

      <section className="py-6">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-20 stagger-children">
            {HELP_CARDS.map(({ icon: Icon, title, desc, href, actionText }) => (
              <Card
                key={title}
                className="group relative flex flex-col bg-card/50 border border-border/40 hover:border-primary/20 hover:shadow-sm transition-all duration-200 overflow-hidden"
              >
                <CardHeader>
                  <div className="p-3 bg-primary/10 rounded-xl w-fit mb-4 group-hover:bg-primary/20 transition-colors">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-lg font-bold">{title}</CardTitle>
                  <CardDescription className="text-xs text-muted-foreground/70">
                    {desc}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-end">
                  <Link href={href} className="block w-full">
                    <Button
                      variant="outline"
                      className="w-full text-xs font-semibold h-9 cursor-pointer"
                    >
                      {actionText} →
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section
        id="getting-started"
        className="py-20 bg-muted/30 dark:bg-muted/5 border-y border-border/40 relative"
      >
        <div className="container mx-auto max-w-4xl px-4">
          <div className="text-center mb-12">
            <p className="text-sm font-bold text-primary uppercase tracking-widest mb-3">FAQ</p>
            <h2 className="text-3xl font-bold">Frequently Asked Questions</h2>
          </div>
          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="space-y-3">
              {[
                {
                  value: "1",
                  q: "How do I create and decompose my first problem tree?",
                  a: 'Sign in, click "New Problem", describe your challenge, and press "Create & Decompose". The AI will output a structured resolution tree in seconds.',
                },
                {
                  value: "2",
                  q: "How does the AI decomposition algorithm work?",
                  a: "Our engine parses your natural language input, splits goals from constraints, and runs recursive model evaluations to define primary sub-problems.",
                },
                {
                  value: "3",
                  q: "Can I edit the generated problem nodes manually?",
                  a: "Yes. Collaborators with write access can modify problem titles, alter status, append comments, or request solution regenerations.",
                },
                {
                  value: "4",
                  q: "How are solution action plans generated?",
                  a: 'Select any node and click "Generate Solution". Our system pulls context from parent and sibling nodes, executes AI completion via streaming, and saves the output.',
                },
                {
                  value: "5",
                  q: "What are the differences between plans?",
                  a: "Free: 3 problems/month, basic features. Pro ($19/mo): Unlimited, file attachments, priority support. Enterprise ($99/mo): All Pro + teams, API, webhooks.",
                },
                {
                  value: "6",
                  q: "How secure is my data?",
                  a: "AES-256-GCM encryption for credentials, TLS 1.3 for all traffic, SSRF protection on webhooks. Your data is never used to train models.",
                },
              ].map(({ value, q, a }) => (
                <AccordionItem
                  key={value}
                  value={value}
                  className="bg-card/50 border border-border/40 rounded-xl px-5 py-1 hover:border-primary/20 transition-all duration-200"
                >
                  <AccordionTrigger className="text-left font-bold text-sm hover:text-primary transition-colors py-3.5">
                    {q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground/70 text-sm leading-relaxed pb-4">
                    {a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto max-w-5xl px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Additional Resources</h2>
            <p className="text-sm text-muted-foreground/70 max-w-md mx-auto">
              Explore developer guides and product documentation.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto stagger-children">
            <Card className="bg-card/50 border border-border/40 hover:border-primary/20 hover:shadow-sm transition-all duration-200">
              <CardHeader>
                <FileText className="h-8 w-8 text-primary mb-3" />
                <CardTitle className="text-lg font-bold">Documentation</CardTitle>
                <CardDescription className="text-xs">
                  Developer API setup guides and specifications.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="outline"
                  className="w-full text-xs font-semibold h-9 cursor-pointer"
                >
                  Browse Docs
                </Button>
              </CardContent>
            </Card>
            <Card className="bg-card/50 border border-border/40 hover:border-primary/20 hover:shadow-sm transition-all duration-200">
              <CardHeader>
                <MessageSquare className="h-8 w-8 text-primary mb-3" />
                <CardTitle className="text-lg font-bold">Community Forums</CardTitle>
                <CardDescription className="text-xs">
                  Share templates and exchange strategies.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="outline"
                  className="w-full text-xs font-semibold h-9 cursor-pointer"
                >
                  Join Community
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-20 bg-muted/30 dark:bg-muted/5 border-t border-border/40">
        <div className="container mx-auto max-w-2xl px-4 text-center space-y-5">
          <h2 className="text-3xl font-bold tracking-tight">Still Have Questions?</h2>
          <p className="text-sm text-muted-foreground/70 max-w-md mx-auto">
            Our support team is available 24/7.
          </p>
          <Link href="/contact" className="inline-block">
            <Button
              size="lg"
              className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-bold cursor-pointer h-12 px-8"
            >
              Contact Support <ChevronRight className="ml-1.5 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
