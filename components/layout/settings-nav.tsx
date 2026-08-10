"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/dashboard/settings", label: "Profile & AI" },
  { href: "/dashboard/settings/billing", label: "Billing & Credits" },
  { href: "/dashboard/settings/integrations", label: "Integrations" },
  { href: "/dashboard/settings/webhooks", label: "Webhooks" },
  { href: "/dashboard/settings/api-keys", label: "API Keys" },
];

export function SettingsNav() {
  const pathname = usePathname();

  return (
    <div className="border-b border-border/40 bg-background/60 backdrop-blur-sm sticky top-0 z-10">
      <div className="max-w-4xl mx-auto px-6 sm:px-8 flex gap-0.5 overflow-x-auto scrollbar-none">
        {TABS.map((tab) => {
          const isActive =
            tab.href === "/dashboard/settings"
              ? pathname === tab.href
              : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "shrink-0 px-3.5 py-3 text-xs sm:text-sm font-medium transition-all duration-200 relative whitespace-nowrap",
                isActive
                  ? "text-foreground"
                  : "text-muted-foreground/60 hover:text-foreground"
              )}
            >
              {tab.label}
              {isActive && (
                <span className="absolute bottom-0 inset-x-3 h-0.5 bg-gradient-to-r from-primary/80 to-primary rounded-full animate-scale-in" />
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
