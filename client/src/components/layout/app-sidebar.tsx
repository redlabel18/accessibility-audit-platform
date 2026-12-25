"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen, Plus } from "lucide-react";
import { APP_NAV_ITEMS, isNavItemActive } from "@/components/layout/nav-items";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useApiHealth } from "@/hooks/use-api-health";
import { cn } from "@/lib/utils";

interface AppSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function AppSidebar({ collapsed, onToggleCollapse }: AppSidebarProps) {
  const pathname = usePathname();
  const health = useApiHealth();

  return (
    <aside
      aria-label="Primary navigation"
      className={cn(
        "bg-sidebar border-sidebar-border sticky top-0 hidden h-screen shrink-0 flex-col border-r transition-[width] duration-200 lg:flex",
        collapsed ? "w-[74px]" : "w-64"
      )}
    >
      {/* Brand header */}
      <div
        className={cn(
          "flex h-16 items-center border-b border-sidebar-border px-4",
          collapsed ? "justify-center" : "justify-between"
        )}
      >
        <Link href="/dashboard" className="outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg">
          <BrandLogo compact={collapsed} />
        </Link>
        {!collapsed && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="text-muted-foreground hover:text-foreground"
          >
            <PanelLeftClose className="size-4" aria-hidden="true" />
          </Button>
        )}
      </div>

      {/* Expand button when collapsed */}
      {collapsed && (
        <div className="flex justify-center pt-3">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={onToggleCollapse}
                aria-label="Expand sidebar"
              >
                <PanelLeftOpen className="size-4" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Expand sidebar</TooltipContent>
          </Tooltip>
        </div>
      )}

      {/* Quick Action CTA */}
      <div className={cn("px-3 pt-4", collapsed && "flex justify-center px-2")}>
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="brand" size="icon" asChild>
                <Link href="/scans/new" aria-label="New website scan">
                  <Plus className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">New Website Scan</TooltipContent>
          </Tooltip>
        ) : (
          <Button variant="brand" size="default" className="w-full" asChild>
            <Link href="/scans/new">
              <Plus className="size-4" aria-hidden="true" />
              New Website Scan
            </Link>
          </Button>
        )}
      </div>

      {/* Nav links */}
      <nav className="flex-1 space-y-1 px-3 py-5">
        {!collapsed && (
          <p className="mb-2 px-2.5 text-[11px] font-medium tracking-[0.1em] text-muted-foreground/80 uppercase">
            Workspace
          </p>
        )}
        {APP_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isNavItemActive(item, pathname);

          const link = (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group relative flex items-center gap-3 rounded-lg px-2.5 py-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                collapsed && "justify-center px-0",
                active
                  ? "bg-gradient-to-r from-blue-500/18 via-indigo-500/12 to-purple-500/10 text-white"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-white"
              )}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-2 bottom-2 left-0 w-0.5 rounded-full bg-gradient-to-b from-blue-400 to-purple-400"
                />
              )}
              <Icon
                className={cn(
                  "size-[18px] shrink-0",
                  active
                    ? "text-blue-400"
                    : "text-slate-400 group-hover:text-slate-200"
                )}
                aria-hidden="true"
              />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );

          if (collapsed) {
            return (
              <Tooltip key={item.href}>
                <TooltipTrigger asChild>{link}</TooltipTrigger>
                <TooltipContent side="right">{item.label}</TooltipContent>
              </Tooltip>
            );
          }
          return link;
        })}
      </nav>

      {/* API Health footer */}
      <div className="border-t border-sidebar-border p-3">
        <div
          className={cn(
            "flex items-center gap-2.5 rounded-lg bg-white/[0.025] px-3 py-2 text-xs",
            collapsed && "justify-center px-0"
          )}
          title={
            health === "online"
              ? "Express API reachable"
              : health === "offline"
                ? "API unreachable"
                : "Checking API status"
          }
        >
          <span
            aria-hidden="true"
            className={cn(
              "size-2 shrink-0 rounded-full",
              health === "online" && "bg-emerald-400 shadow-[0_0_8px_#34d399]",
              health === "offline" && "bg-rose-400 shadow-[0_0_8px_#fb7185]",
              health === "checking" && "animate-pulse bg-slate-400"
            )}
          />
          {!collapsed && (
            <span className="truncate text-muted-foreground">
              {health === "online"
                ? "API Connected"
                : health === "offline"
                  ? "API Unreachable"
                  : "Checking API…"}
            </span>
          )}
        </div>
      </div>
    </aside>
  );
}
