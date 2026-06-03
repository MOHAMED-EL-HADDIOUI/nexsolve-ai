"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, Mail, MessageSquare, HelpCircle, Send, Headphones } from "lucide-react";
import { PublicNav } from "@/components/public-nav";
import { Footer } from "@/components/footer";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const OPTION_CARDS = [
  {
    icon: Mail,
    title: "Email Support",
    desc: "Get in-depth engineering help",
    content: "support@nexsolve.ai",
    actionText: "Send Mail",
    actionHref: "mailto:support@nexsolve.ai",
  },
  {
    icon: MessageSquare,
    title: "Live Chat",
    desc: "Average response time < 5m",
    content: "Available 24/7",
    actionText: "Open Chat",
    actionHref: "#",
  },
  {
    icon: HelpCircle,
    title: "Knowledge Center",
    desc: "Find quick resolution guides",
    content: "150+ articles & tutorials",
    actionText: "Explore Articles",
    actionHref: "/help",
  },
];

const CONTACT_FAQ = [
  {
    q: "How fast do support agents respond?",
    a: "Standard tickets receive responses within 12 hours. Premium Pro and Enterprise accounts have priority queues with SLA responses under 1 hour.",
  },
  {
    q: "Do you offer developer integrations support?",
    a: "Yes. Enterprise accounts have dedicated Slack integrations and coordination engineers to assist with custom webhook setups and REST API usage.",
  },
  {
    q: "Can I schedule a live custom demo?",
    a: "Certainly. You can contact our sales queue at sales@nexsolve.ai or specify a demo request in the contact form below.",
  },
];

export default function ContactPage() {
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

      {/* ── Contact Hero ── */}
      <section className="relative pt-16 pb-12 md:pt-24 md:pb-16 lg:pt-32 lg:pb-20">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="text-center mb-16 animate-fade-up space-y-4">
            <div className="inline-flex items-center gap-2.5 px-4.5 py-2 rounded-full bg-primary/10 dark:bg-primary/20 border border-primary/20 text-xs font-semibold tracking-wide text-primary uppercase select-none">
              <Headphones className="h-3.5 w-3.5" />
              Customer Support Center
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight font-mono">
              Get in Touch
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Have questions, custom inquiries, or integration roadblocks? Send us a message and our support team will respond quickly.
            </p>
          </div>
        </div>
      </section>

      {/* ── Support Options Grid ── */}
      <section className="py-6">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="grid md:grid-cols-3 gap-8 stagger-children mb-20">
            {OPTION_CARDS.map(({ icon: Icon, title, desc, content, actionText, actionHref }) => (
              <Card
                key={title}
                className="bg-card/60 backdrop-blur-sm border border-border/40 hover:border-primary/20 hover:shadow-md transition-all duration-300 cursor-pointer transform hover:scale-[1.01]"
              >
                <CardHeader>
                  <div className="p-3 bg-primary/10 rounded-xl w-fit mb-4">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-lg font-bold font-mono">{title}</CardTitle>
                  <CardDescription className="text-xs text-muted-foreground">{desc}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="text-sm font-semibold font-mono text-foreground/80">{content}</div>
                  <Link href={actionHref} className="block w-full">
                    <Button variant="outline" className="w-full text-xs font-semibold h-9.5 cursor-pointer">
                      {actionText}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* ── Redesigned Contact Form ── */}
          <div className="max-w-2xl mx-auto mb-24 animate-fade-in">
            <Card className="bg-card/60 backdrop-blur-sm border border-border/40 overflow-hidden relative">
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 via-primary to-emerald-500" />
              <CardHeader className="pt-8 pb-4">
                <CardTitle className="text-xl font-bold font-mono">Send a Message</CardTitle>
                <CardDescription className="text-xs">
                  Fill out your details below and our team will get back to you within 24 hours.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4">
                <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono">Full Name</Label>
                      <Input
                        id="name"
                        placeholder="John Doe"
                        className="h-11 rounded-lg border-border/60 focus:border-primary focus:ring-primary/20"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="john@example.com"
                        className="h-11 rounded-lg border-border/60 focus:border-primary focus:ring-primary/20"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject" className="text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono">Subject</Label>
                    <Input
                      id="subject"
                      placeholder="How can we assist you?"
                      className="h-11 rounded-lg border-border/60 focus:border-primary focus:ring-primary/20"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message" className="text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono">Your Message</Label>
                    <Textarea
                      id="message"
                      placeholder="Detail your request or integration hurdles..."
                      rows={6}
                      className="rounded-lg border-border/60 focus:border-primary focus:ring-primary/20 resize-none"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-11.5 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-semibold shadow-md hover:shadow-lg shadow-indigo-500/10 cursor-pointer"
                  >
                    Send Secure Message
                    <Send className="ml-2 h-4 w-4" />
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ── FAQ Section ── */}
      <section className="py-20 md:py-24 bg-muted/30 dark:bg-muted/5 border-t border-border/40">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="text-center mb-16">
            <p className="text-sm font-bold text-primary uppercase tracking-widest mb-3 font-mono">
              Help Options
            </p>
            <h2 className="text-3xl font-bold font-mono">Support FAQ</h2>
          </div>

          <div className="grid gap-6 max-w-3xl mx-auto stagger-children">
            {CONTACT_FAQ.map(({ q, a }) => (
              <Card
                key={q}
                className="bg-card/60 backdrop-blur-sm border border-border/40 hover:border-primary/20 hover:shadow-md transition-all duration-300 cursor-pointer transform hover:scale-[1.01]"
              >
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-bold font-mono flex items-start gap-2">
                    <HelpCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span>{q}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground leading-relaxed pl-9">
                  <p>{a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
