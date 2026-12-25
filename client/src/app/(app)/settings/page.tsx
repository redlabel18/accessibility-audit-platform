"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  Info,
  KeyRound,
  LogOut,
  RefreshCw,
  ShieldAlert,
  Sliders,
  Trash2,
  UserCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/auth-context";
import {
  DEFAULT_UI_PREFERENCES,
  loadUiPreferences,
  saveUiPreferences,
  subscribeUiPreferences,
} from "@/lib/preferences";
import { PageHeader } from "@/components/shared/page-header";
import { CopyButton } from "@/components/shared/copy-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function SettingsPage() {
  const { user, logout, refreshUser } = useAuth();
  const router = useRouter();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const prefs = useSyncExternalStore(
    subscribeUiPreferences,
    loadUiPreferences,
    () => DEFAULT_UI_PREFERENCES
  );

  async function handleRefreshSession() {
    setIsRefreshing(true);
    const updated = await refreshUser();
    setIsRefreshing(false);
    if (updated) {
      toast.success("Session verified with backend");
    } else {
      toast.error("Session could not be verified");
    }
  }

  async function handleLogout() {
    setIsLoggingOut(true);
    await logout();
    toast.success("Signed out successfully");
    router.replace("/login");
  }

  function handleAutoRedirectChange(checked: boolean) {
    saveUiPreferences({ autoRedirectOnComplete: checked });
    toast.success("Browser preference updated");
  }

  function handlePollIntervalChange(value: string) {
    const ms = Number(value);
    saveUiPreferences({ pollIntervalMs: ms });
    toast.success("Polling interval updated");
  }

  return (
    <div className="animate-fade-in-up space-y-6">
      <PageHeader
        title="Profile & Settings"
        description="Inspect your authenticated account details, active cookie session, and browser-local polling preferences."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Authenticated Profile */}
        <Card className="surface-glass rounded-2xl lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-white">
              <UserCircle2 className="size-4 text-blue-400" aria-hidden="true" />
              Account Profile
            </CardTitle>
            <CardDescription>
              Loaded directly from <code className="font-mono text-xs">GET /api/auth/me</code>.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <dl className="space-y-3 text-sm">
              <div className="flex flex-col justify-between gap-1 rounded-xl border border-border/70 bg-background/40 px-4 py-3 sm:flex-row sm:items-center">
                <dt className="text-xs text-muted-foreground">Full Name</dt>
                <dd className="font-medium text-white">{user?.name || "—"}</dd>
              </div>
              <div className="flex flex-col justify-between gap-1 rounded-xl border border-border/70 bg-background/40 px-4 py-3 sm:flex-row sm:items-center">
                <dt className="text-xs text-muted-foreground">Email Address</dt>
                <dd className="font-mono text-xs text-slate-200 sm:text-sm">
                  {user?.email || "—"}
                </dd>
              </div>
              <div className="flex flex-col justify-between gap-2 rounded-xl border border-border/70 bg-background/40 px-4 py-3 sm:flex-row sm:items-center">
                <dt className="text-xs text-muted-foreground">User ID</dt>
                <dd className="flex items-center gap-2">
                  <code className="font-mono text-xs text-slate-300">
                    {user?.id || "—"}
                  </code>
                  {user?.id && (
                    <CopyButton
                      value={user.id}
                      size="icon-sm"
                      label="Copy user ID"
                    />
                  )}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefreshSession}
                disabled={isRefreshing}
              >
                <RefreshCw
                  className={isRefreshing ? "size-3.5 animate-spin" : "size-3.5"}
                  aria-hidden="true"
                />
                Verify Session
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleLogout}
                disabled={isLoggingOut}
              >
                <LogOut className="size-3.5" aria-hidden="true" />
                Sign Out
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Browser-local UX Preferences */}
        <Card className="surface-glass rounded-2xl lg:col-span-5">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base text-white">
                <Sliders className="size-4 text-purple-400" aria-hidden="true" />
                Scan Monitor Preferences
              </CardTitle>
              <Badge variant="outline" className="text-[10px]">
                Browser local
              </Badge>
            </div>
            <CardDescription>
              Stored only in this browser. Never contains credentials or JWTs.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-background/40 p-4">
              <div className="space-y-0.5">
                <Label htmlFor="pref-auto-redirect" className="text-sm text-white">
                  Auto-open report
                </Label>
                <p className="text-xs text-muted-foreground">
                  Redirect from Scan Progress to Results when completed.
                </p>
              </div>
              <Switch
                id="pref-auto-redirect"
                checked={prefs.autoRedirectOnComplete}
                onCheckedChange={handleAutoRedirectChange}
              />
            </div>

            <div className="space-y-2 rounded-xl border border-border/70 bg-background/40 p-4">
              <Label htmlFor="pref-poll-interval" className="text-sm text-white">
                Live polling interval
              </Label>
              <p className="text-xs text-muted-foreground">
                How often pending/running scans query <code className="font-mono">GET /api/scans/:id</code>.
              </p>
              <Select
                value={String(prefs.pollIntervalMs)}
                onValueChange={handlePollIntervalChange}
              >
                <SelectTrigger id="pref-poll-interval" className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2000">Every 2 seconds</SelectItem>
                  <SelectItem value="2500">Every 2.5 seconds (default)</SelectItem>
                  <SelectItem value="5000">Every 5 seconds</SelectItem>
                  <SelectItem value="10000">Every 10 seconds</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Unsupported Backend Features Notice */}
      <Card className="surface-glass rounded-2xl border-amber-500/20">
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2.5">
            <CardTitle className="flex items-center gap-2 text-base text-white">
              <Info className="size-4 text-amber-400" aria-hidden="true" />
              Account Features Pending Backend Endpoints
            </CardTitle>
            <Badge
              variant="outline"
              className="border-amber-500/35 bg-amber-500/10 text-amber-200"
            >
              Read-only
            </Badge>
          </div>
          <CardDescription>
            The current Express API only exposes register, login, current user,
            and logout routes. These controls are intentionally disabled rather
            than simulated.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2 rounded-xl border border-border/70 bg-background/30 p-4 opacity-75">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
              <UserCircle2 className="size-4 text-muted-foreground" aria-hidden="true" />
              Edit Profile
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Requires a backend route such as{" "}
              <code className="font-mono">PATCH /api/auth/me</code> to persist
              name or email changes.
            </p>
            <Button variant="outline" size="sm" disabled>
              Unavailable
            </Button>
          </div>

          <div className="space-y-2 rounded-xl border border-border/70 bg-background/30 p-4 opacity-75">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
              <KeyRound className="size-4 text-muted-foreground" aria-hidden="true" />
              Change Password
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Requires a dedicated password verification and update endpoint on
              the Express server.
            </p>
            <Button variant="outline" size="sm" disabled>
              Unavailable
            </Button>
          </div>

          <div className="space-y-2 rounded-xl border border-rose-500/20 bg-rose-500/[0.03] p-4 opacity-75">
            <div className="flex items-center gap-2 text-sm font-medium text-rose-200">
              <Trash2 className="size-4 text-rose-400" aria-hidden="true" />
              Delete Account
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Requires a backend deletion route (e.g.{" "}
              <code className="font-mono">DELETE /api/auth/me</code>) with scan
              cleanup.
            </p>
            <Button variant="outline" size="sm" disabled>
              Unavailable
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <ShieldAlert className="size-3.5 shrink-0 text-blue-400" aria-hidden="true" />
        <span>
          Authentication uses an HTTP-only <code className="font-mono">token</code>{" "}
          cookie managed exclusively by the Express API (24-hour expiry).
        </span>
      </div>
    </div>
  );
}
