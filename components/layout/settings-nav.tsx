"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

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
    <div className="border-b bg-background sticky top-0 z-10">
      <div className="max-w-4xl mx-auto px-8 flex gap-1 overflow-x-auto">
        {TABS.map((tab) => {
          const isActive =
            tab.href === "/dashboard/settings"
              ? pathname === tab.href
              : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`shrink-0 px-3 py-3 text-sm font-medium border-b-2 transition-colors ${
                isActive
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
