"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Brain, Menu, X, ArrowRight, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const NAV_ITEMS = [
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function PublicNav() {
  const pathname = usePathname();
  const { status } = useSession();
  const [isOpen, setIsOpen] = useState(false);

  const isLoggedIn = status === "authenticated";
  const isLoading = status === "loading";

  const closeMenu = useCallback(() => setIsOpen(false), []);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeMenu]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl transition-all duration-300">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 py-3 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group cursor-pointer">
          <div className="relative p-2 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 group-hover:from-primary/20 group-hover:to-primary/10 transition-all duration-300 shadow-sm">
            <Brain className="h-5 w-5 sm:h-6 sm:w-6 text-primary transition-transform duration-300 group-hover:scale-105" />
            <div className="absolute inset-0 rounded-xl bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-md" />
          </div>
          <span className="text-lg sm:text-xl font-bold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-primary bg-clip-text text-transparent">
            NexSolve AI
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map(({ href, label }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`relative px-3.5 py-2 text-sm font-medium transition-all duration-200 rounded-lg cursor-pointer ${
                  isActive
                    ? "text-primary bg-primary/5"
                    : "text-muted-foreground/70 hover:text-foreground hover:bg-muted/50"
                }`}
              >
                {label}
                {isActive && (
                  <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-gradient-to-r from-primary/80 to-primary rounded-full animate-scale-in" />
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
                className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-medium shadow-md hover:shadow-lg shadow-indigo-500/10 transition-all cursor-pointer h-9"
              >
                Dashboard
                <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Button>
            </Link>
          ) : (
            <>
              <Link
                href="/auth/signin"
                className="px-3.5 py-2 text-sm font-medium text-muted-foreground/70 hover:text-foreground transition-colors cursor-pointer rounded-lg hover:bg-muted/50"
              >
                Sign In
              </Link>
              <Link href="/auth/signup" className="ml-1">
                <Button
                  size="sm"
                  className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-medium shadow-md hover:shadow-lg shadow-indigo-500/10 transition-all cursor-pointer h-9"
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
            className="cursor-pointer h-9 w-9"
          >
            {isOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden border-b border-border/50 bg-background/95 backdrop-blur-xl shadow-lg animate-fade-down">
          <nav className="container mx-auto px-4 sm:px-6 py-5 flex flex-col space-y-2">
            {NAV_ITEMS.map(({ href, label }) => {
              const isActive = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "text-primary bg-primary/5"
                      : "text-muted-foreground/70 hover:text-foreground hover:bg-muted/50"
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  {label}
                </Link>
              );
            })}
            <div className="h-px bg-border/60 my-3" />

            {isLoading ? (
              <div className="w-full h-11 bg-muted animate-pulse rounded-lg" />
            ) : isLoggedIn ? (
              <Link href="/dashboard" onClick={() => setIsOpen(false)} className="w-full">
                <Button className="w-full h-11 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white font-semibold cursor-pointer">
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <div className="flex flex-col gap-2 pt-1">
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
