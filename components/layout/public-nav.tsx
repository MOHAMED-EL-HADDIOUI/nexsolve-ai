"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Brain, Menu, X, ArrowRight, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

const NAV_ITEMS = [
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function PublicNav() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [isOpen, setIsOpen] = useState(false);

  const isLoggedIn = status === "authenticated";
  const isLoading = status === "loading";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/85 backdrop-blur-md transition-all duration-300">
      <div className="container mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group cursor-pointer">
          <div className="relative p-2 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-all duration-300 shadow-sm shadow-primary/5">
            <Brain className="h-6 w-6 text-primary transition-transform duration-300 group-hover:rotate-6" />
            <div className="absolute inset-0 rounded-xl bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-primary bg-clip-text text-transparent transition-all duration-300">
            NexSolve AI
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1.5">
          {NAV_ITEMS.map(({ href, label }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`relative px-4 py-2 text-sm font-medium transition-all duration-200 rounded-lg cursor-pointer ${
                  isActive
                    ? "text-primary bg-primary/5"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                {label}
                {isActive && (
                  <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-primary rounded-full animate-fade-in" />
                )}
              </Link>
            );
          })}
          
          <div className="w-px h-5 bg-border/60 mx-3" />
          <ThemeToggle />
          
          {isLoading ? (
            <div className="w-20 h-9 bg-muted animate-pulse rounded-lg ml-2" />
          ) : isLoggedIn ? (
            <Link href="/dashboard" className="ml-2">
              <Button
                size="sm"
                className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-medium shadow-md hover:shadow-lg shadow-primary/10 transition-all cursor-pointer"
              >
                Dashboard
                <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Button>
            </Link>
          ) : (
            <>
              <Link
                href="/auth/signin"
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                Sign In
              </Link>
              <Link href="/auth/signup" className="ml-2">
                <Button
                  size="sm"
                  className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-medium shadow-md hover:shadow-lg shadow-primary/15 transition-all cursor-pointer"
                >
                  Get Started
                  <Sparkles className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </Link>
            </>
          )}
        </nav>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            className="cursor-pointer"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden absolute top-[61px] left-0 right-0 border-b border-border bg-background/95 backdrop-blur-lg shadow-lg z-50 animate-fade-in">
          <nav className="container mx-auto px-4 py-6 flex flex-col space-y-3">
            {NAV_ITEMS.map(({ href, label }) => {
              const isActive = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`px-4 py-3 rounded-lg text-base font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "text-primary bg-primary/5"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  {label}
                </Link>
              );
            })}
            <div className="h-px bg-border/60 my-2" />
            
            {isLoading ? (
              <div className="w-full h-11 bg-muted animate-pulse rounded-lg" />
            ) : isLoggedIn ? (
              <Link href="/dashboard" onClick={() => setIsOpen(false)} className="w-full">
                <Button className="w-full h-11 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white font-semibold cursor-pointer">
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <div className="flex flex-col gap-2 pt-2">
                <Link href="/auth/signin" onClick={() => setIsOpen(false)} className="w-full">
                  <Button variant="outline" className="w-full h-11 cursor-pointer">
                    Sign In
                  </Button>
                </Link>
                <Link href="/auth/signup" onClick={() => setIsOpen(false)} className="w-full">
                  <Button className="w-full h-11 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white font-semibold cursor-pointer">
                    Get Started Free
                  </Button>
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
