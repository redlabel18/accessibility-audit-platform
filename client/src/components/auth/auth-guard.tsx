"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { sanitizeNextPath } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const { isAuthenticated, isLoading, sessionExpired, isSigningOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading || isAuthenticated) return;

    // Avoid appending ?next=<current> when the user explicitly signed out.
    if (isSigningOut) {
      router.replace("/login");
      return;
    }

    const search =
      typeof window !== "undefined" ? window.location.search : "";
    const currentPath = `${pathname || "/dashboard"}${search}`;
    const safeNext = sanitizeNextPath(currentPath, "/dashboard");

    const params = new URLSearchParams();
    params.set("next", safeNext);
    if (sessionExpired) {
      params.set("expired", "1");
    }

    router.replace(`/login?${params.toString()}`);
  }, [isAuthenticated, isLoading, isSigningOut, pathname, router, sessionExpired]);

  if (isLoading) {
    return (
      <div
        className="flex min-h-screen w-full items-stretch"
        role="status"
        aria-label="Verifying session"
      >
        <div className="bg-sidebar border-sidebar-border hidden w-64 shrink-0 border-r p-5 lg:block">
          <Skeleton className="mb-8 h-8 w-36" />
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

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
