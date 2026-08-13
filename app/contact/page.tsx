"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, MessageSquare, HelpCircle, Send, Headphones } from "lucide-react";
import { PublicNav } from "@/components/layout/public-nav";
import { Footer } from "@/components/layout/footer";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const OPTION_CARDS = [
  {
    icon: Mail,
    title: "Email Support",
    desc: "In-depth engineering help",
    content: "support@nexsolve.ai",
    actionText: "Send Mail",
    actionHref: "mailto:support@nexsolve.ai",
  },
  {
    icon: MessageSquare,
    title: "Live Chat",
    desc: "Avg response < 5 min",
    content: "Available 24/7",
    actionText: "Open Chat",
    actionHref: "#",
  },
  {
    icon: HelpCircle,
    title: "Help Center",
    desc: "Quick resolution guides",
    content: "150+ articles",
    actionText: "Browse Guides",
    actionHref: "/help",
  },
];

export default function ContactPage() {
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
              Customer Support
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight">
              Get in Touch
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground/80 max-w-2xl mx-auto leading-relaxed">
              Have questions or need help? Our team is ready to assist.
            </p>
          </div>
        </div>
      </section>

      <section className="py-6">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="grid md:grid-cols-3 gap-6 stagger-children mb-20">
            {OPTION_CARDS.map(({ icon: Icon, title, desc, content, actionText, actionHref }) => (
              <Card
                key={title}
                className="bg-card/50 border border-border/40 hover:border-primary/20 hover:shadow-sm transition-all duration-200"
              >
                <CardHeader>
                  <div className="p-3 bg-primary/10 rounded-xl w-fit mb-4">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-lg font-bold">{title}</CardTitle>
                  <CardDescription className="text-xs text-muted-foreground/70">
                    {desc}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-sm font-semibold text-foreground/80">{content}</div>
                  <Link href={actionHref} className="block w-full">
                    <Button
                      variant="outline"
                      className="w-full text-xs font-semibold h-9 cursor-pointer"
                    >
                      {actionText}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="max-w-2xl mx-auto mb-24 animate-fade-in">
            <Card className="bg-card/50 border border-border/40 overflow-hidden relative shadow-sm">
              <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-indigo-500 via-primary to-emerald-500" />
              <CardHeader className="pt-7 pb-4">
                <CardTitle className="text-xl font-bold">Send a Message</CardTitle>
                <CardDescription className="text-xs">
                  Fill out the form and we&apos;ll respond within 24 hours.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4">
                <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-xs font-semibold">
                        Full Name
                      </Label>
                      <Input
                        id="name"
                        placeholder="John Doe"
                        className="h-11 border-border/60 focus:border-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-xs font-semibold">
                        Email
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="john@example.com"
                        className="h-11 border-border/60 focus:border-primary"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subject" className="text-xs font-semibold">
                      Subject
                    </Label>
                    <Input
                      id="subject"
                      placeholder="How can we help?"
                      className="h-11 border-border/60 focus:border-primary"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="message" className="text-xs font-semibold">
                      Message
                    </Label>
                    <Textarea
                      id="message"
                      placeholder="Tell us more..."
                      rows={5}
                      className="border-border/60 focus:border-primary resize-none"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full h-11 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-semibold shadow-sm cursor-pointer gap-2"
                  >
                    <Send className="h-4 w-4" /> Send Message
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
