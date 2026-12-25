"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { MobileNav } from "@/components/layout/mobile-nav";
import { UserMenu } from "@/components/layout/user-menu";
import { Button } from "@/components/ui/button";

function getRouteLabel(pathname: string): string {
  if (pathname === "/dashboard") return "Overview";
  if (pathname === "/scans/new") return "New Website Scan";
  if (pathname === "/scans") return "Scan History";
  if (pathname.endsWith("/progress")) return "Live Scan Progress";
  if (pathname.endsWith("/results")) return "Accessibility Report";
  if (pathname.startsWith("/scans/")) return "Scan Details";
  if (pathname === "/settings") return "Profile & Settings";
  return "Workspace";
}

export function Topbar() {
  const pathname = usePathname();
  const routeLabel = getRouteLabel(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border/70 bg-[#070b16]/80 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <MobileNav />
        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden text-muted-foreground sm:inline">
            A11yPulse
          </span>
          <span className="hidden text-muted-foreground/50 sm:inline">/</span>
          <span className="truncate font-medium text-white">{routeLabel}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {pathname !== "/scans/new" && (
          <Button
            variant="outline"
            size="sm"
            className="hidden border-primary/30 bg-primary/10 text-blue-200 hover:bg-primary/20 sm:inline-flex"
            asChild
          >
            <Link href="/scans/new">
              <Plus className="size-3.5" aria-hidden="true" />
              New Scan
            </Link>
          </Button>
        )}
        <UserMenu />
      </div>
    </header>
  );
}
