"use client";

import Link from "next/link";
import { Brain, Twitter, Linkedin, Github, Mail } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-border/50 bg-muted/20 dark:bg-muted/5 overflow-hidden">
      {/* Decorative gradient blob */}
      <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-gradient-radial from-primary/5 to-transparent rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute -top-32 -right-32 w-80 h-80 bg-gradient-radial from-emerald-500/5 to-transparent rounded-full blur-3xl -z-10 pointer-events-none" />

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 py-14 sm:py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 sm:gap-10">
          {/* Brand Info */}
          <div className="col-span-2 space-y-4.5">
            <Link href="/" className="flex items-center gap-2.5 group cursor-pointer w-fit">
              <div className="p-2 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 group-hover:from-primary/20 group-hover:to-primary/10 transition-all duration-300">
                <Brain className="h-5 w-5 text-primary" />
              </div>
              <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-primary bg-clip-text text-transparent">
                NexSolve AI
              </span>
            </Link>
            <p className="text-sm text-muted-foreground/80 leading-relaxed max-w-sm">
              Empowering engineers, teams, and visionaries to decompose complex problems and build
              structured AI-powered solutions in minutes.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {[
                { href: "https://twitter.com", icon: Twitter, label: "Twitter" },
                { href: "https://linkedin.com", icon: Linkedin, label: "LinkedIn" },
                { href: "https://github.com", icon: Github, label: "GitHub" },
                { href: "mailto:hello@nexsolve.ai", icon: Mail, label: "Email" },
              ].map(({ href, icon: Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="p-2.5 rounded-xl bg-card border border-border/50 hover:border-primary/30 hover:bg-primary/5 hover:text-primary transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Column 1 */}
          <div className="space-y-3.5">
            <h3 className="font-semibold text-xs tracking-widest uppercase text-foreground/60">
              Product
            </h3>
            <ul className="space-y-2 text-sm">
              {[
                { href: "/features", label: "Features" },
                { href: "/pricing", label: "Pricing" },
              ].map(({ href, label }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="text-muted-foreground/70 hover:text-primary transition-colors cursor-pointer"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2 */}
          <div className="space-y-3.5">
            <h3 className="font-semibold text-xs tracking-widest uppercase text-foreground/60">
              Company
            </h3>
            <ul className="space-y-2 text-sm">
              {[
                { href: "/about", label: "About" },
                { href: "/contact", label: "Contact" },
              ].map(({ href, label }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="text-muted-foreground/70 hover:text-primary transition-colors cursor-pointer"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 */}
          <div className="space-y-3.5">
            <h3 className="font-semibold text-xs tracking-widest uppercase text-foreground/60">
              Support
            </h3>
            <ul className="space-y-2 text-sm">
              {[{ href: "/help", label: "Help Center" }].map(({ href, label }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="text-muted-foreground/70 hover:text-primary transition-colors cursor-pointer"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Separator className="my-8 sm:my-10 bg-border/50" />

        <div className="flex flex-col sm:flex-row justify-between items-center text-xs text-muted-foreground gap-4">
          <p>&copy; {year} NexSolve AI. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="hover:text-primary transition-colors cursor-pointer">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-primary transition-colors cursor-pointer">
              Terms of Service
            </Link>
            <Link href="/cookies" className="hover:text-primary transition-colors cursor-pointer">
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
