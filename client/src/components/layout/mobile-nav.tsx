"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Plus } from "lucide-react";
import { APP_NAV_ITEMS, isNavItemActive } from "@/components/layout/nav-items";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useApiHealth } from "@/hooks/use-api-health";
import { cn } from "@/lib/utils";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const health = useApiHealth();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="size-5" aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="p-0">
        <div className="flex h-16 items-center border-b border-sidebar-border px-5">
          <Link href="/dashboard" onClick={() => setOpen(false)}>
            <BrandLogo />
          </Link>
        </div>
        <SheetTitle className="sr-only">Navigation menu</SheetTitle>
        <SheetDescription className="sr-only">
          Navigate between dashboard, scans, and settings.
        </SheetDescription>

        <div className="px-4 pt-4">
          <Button variant="brand" className="w-full" asChild>
            <Link href="/scans/new" onClick={() => setOpen(false)}>
              <Plus className="size-4" aria-hidden="true" />
              New Website Scan
            </Link>
          </Button>
        </div>

        <nav className="flex-1 space-y-1 px-4 py-5" aria-label="Mobile navigation">
          {APP_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavItemActive(item, pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-gradient-to-r from-blue-500/20 to-purple-500/10 text-white"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-white"
                )}
              >
                <Icon
                  className={cn(
                    "size-4",
                    active ? "text-blue-400" : "text-slate-400"
                  )}
                  aria-hidden="true"
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-sidebar-border p-4">
          <div className="flex items-center gap-2.5 rounded-lg bg-white/[0.025] px-3 py-2 text-xs text-muted-foreground">
            <span
              aria-hidden="true"
              className={cn(
                "size-2 shrink-0 rounded-full",
                health === "online" && "bg-emerald-400",
                health === "offline" && "bg-rose-400",
                health === "checking" && "animate-pulse bg-slate-400"
              )}
            />
            <span>
              {health === "online"
                ? "API Connected"
                : health === "offline"
                  ? "API Unreachable"
                  : "Checking API…"}
            </span>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
