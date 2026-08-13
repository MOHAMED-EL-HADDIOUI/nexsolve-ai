"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  Brain,
  Home,
  Plus,
  FolderOpen,
  Settings,
  LogOut,
  BarChart2,
  Users,
  LayoutTemplate,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { CommandPalette } from "@/components/search";
import { CreditBalanceBadge } from "@/components/credits/credit-balance-badge";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export function DashboardNav() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: Home, exact: true },
    { href: "/dashboard/new", label: "New Problem", icon: Plus, exact: true },
    { href: "/dashboard/problems", label: "Problems", icon: FolderOpen, exact: false },
    { href: "/dashboard/templates", label: "Templates", icon: LayoutTemplate, exact: false },
    { href: "/dashboard/analytics", label: "Analytics", icon: BarChart2, exact: false },
    { href: "/dashboard/teams", label: "Teams", icon: Users, exact: false },
    { href: "/dashboard/settings", label: "Settings", icon: Settings, exact: false },
  ];

  const isActive = (item: (typeof navItems)[number]) =>
    item.exact
      ? pathname === item.href
      : pathname === item.href || pathname.startsWith(item.href + "/");
  const initials =
    session?.user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) ?? "U";

  return (
    <aside className="w-64 border-r border-border/50 bg-card/30 backdrop-blur-sm flex flex-col h-full">
      {/* Brand Header */}
      <div className="p-4.5 border-b border-border/40 space-y-3.5 shrink-0">
        <Link href="/dashboard" className="flex items-center gap-2.5 px-2 cursor-pointer group">
          <div className="p-1.5 rounded-lg bg-gradient-to-br from-primary/15 to-primary/5 group-hover:from-primary/25 group-hover:to-primary/10 transition-all duration-300">
            <Brain className="h-5.5 w-5.5 text-primary" />
          </div>
          <span className="text-base font-bold tracking-tight">NexSolve AI</span>
        </Link>
        <CommandPalette />
        <div className="px-2">
          <CreditBalanceBadge />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3.5 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Link key={item.href} href={item.href} className="block cursor-pointer">
              <div
                className={cn(
                  "flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 relative",
                  active
                    ? "bg-primary/10 text-primary shadow-xs"
                    : "text-muted-foreground/70 hover:text-foreground hover:bg-muted/60"
                )}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-primary animate-scale-in" />
                )}
                <Icon className={cn("h-4.5 w-4.5 shrink-0", active && "text-primary")} />
                <span>{item.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="p-4 border-t border-border/40 space-y-3.5 shrink-0">
        <div className="flex items-center justify-between px-3 py-1.5 rounded-lg border border-border/30 bg-background/40">
          <span className="text-xs font-medium text-muted-foreground">Theme</span>
          <ThemeToggle />
        </div>

        <div className="flex items-center gap-3 px-3 py-1.5">
          <Avatar className="h-8 w-8 shrink-0 ring-2 ring-border/30">
            <AvatarImage src={session?.user?.image || ""} />
            <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold truncate leading-tight">
              {session?.user?.name || "User"}
            </p>
            <p className="text-[10px] text-muted-foreground/70 truncate leading-tight mt-0.5">
              {session?.user?.email}
            </p>
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-2 text-muted-foreground/70 hover:text-destructive hover:bg-destructive/5 transition-all h-9 text-xs font-medium"
          onClick={() => signOut({ callbackUrl: "/" })}
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </aside>
  );
}
