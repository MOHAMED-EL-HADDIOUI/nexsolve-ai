"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { Brain, Home, Plus, FolderOpen, Settings, LogOut, BarChart2, Users, LayoutTemplate } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { CommandPalette } from "@/components/search";
import { CreditBalanceBadge } from "@/components/credits/credit-balance-badge";
import { ThemeToggle } from "@/components/theme-toggle";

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

  return (
    <aside className="w-64 border-r bg-muted/50 flex flex-col">
      <div className="p-4 border-b space-y-3">
        <Link href="/dashboard" className="flex items-center space-x-2 px-2">
          <Brain className="h-7 w-7 text-primary" />
          <span className="text-lg font-bold">NexSolve AI</span>
        </Link>
        <CommandPalette />
        <div className="px-2">
          <CreditBalanceBadge />
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(item.href + "/");

          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t space-y-4">
        <div className="flex items-center justify-between px-3 py-1.5 rounded-lg border bg-background/50">
          <span className="text-xs font-medium text-muted-foreground">Appearance</span>
          <ThemeToggle />
        </div>

        <div className="flex items-center space-x-3 px-3 py-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src={session?.user?.image || ""} />
            <AvatarFallback>{session?.user?.name?.[0] || "U"}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{session?.user?.name}</p>
            <p className="text-xs text-muted-foreground truncate">{session?.user?.email}</p>
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-destructive hover:text-destructive"
          onClick={() => signOut({ callbackUrl: "/" })}
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </aside>
  );
}
