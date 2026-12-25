"use client";

import { Suspense, useSyncExternalStore } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { Topbar } from "@/components/layout/topbar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DEFAULT_UI_PREFERENCES,
  loadUiPreferences,
  saveUiPreferences,
  subscribeUiPreferences,
} from "@/lib/preferences";

function AppShellFallback() {
  return (
    <div
      className="flex min-h-screen w-full items-stretch"
      role="status"
      aria-label="Loading workspace"
    >
      <div className="bg-sidebar border-sidebar-border hidden w-64 shrink-0 border-r p-5 lg:block">
        <Skeleton className="mb-8 h-9 w-36" />
        <div className="space-y-2.5">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-6 p-6 lg:p-8">
        <Skeleton className="h-10 w-56" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    </div>
  );
}

function AppLayoutShell({ children }: { children: React.ReactNode }) {
  const prefs = useSyncExternalStore(
    subscribeUiPreferences,
    loadUiPreferences,
    () => DEFAULT_UI_PREFERENCES
  );

  function handleToggleCollapse() {
    saveUiPreferences({ sidebarCollapsed: !prefs.sidebarCollapsed });
  }

  return (
    <AuthGuard>
      <div className="flex min-h-screen w-full">
        <AppSidebar
          collapsed={prefs.sidebarCollapsed}
          onToggleCollapse={handleToggleCollapse}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />
          <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Suspense fallback={<Skeleton className="h-80 w-full rounded-xl" />}>
              {children}
            </Suspense>
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense fallback={<AppShellFallback />}>
      <AppLayoutShell>{children}</AppLayoutShell>
    </Suspense>
  );
}
