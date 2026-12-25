"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { format, formatDistanceToNow } from "date-fns";
import {
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  FileBarChart2,
  Loader2,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { useScanPolling } from "@/hooks/use-scan-polling";
import { createScan } from "@/lib/api/scans";
import { loadUiPreferences } from "@/lib/preferences";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { ScanStatusBadge } from "@/components/scans/scan-status-badge";
import { ScanProgressStepper } from "@/components/scans/scan-progress-stepper";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const MAX_ATTEMPTS = 3;

export default function ScanProgressPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const scanId = typeof params?.id === "string" ? params.id : "";

  const { scan, isLoading, isPolling, error, lastUpdated, refetch } =
    useScanPolling(scanId);

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [isRescanning, setIsRescanning] = useState(false);

  useEffect(() => {
    if (!scan || (scan.status !== "pending" && scan.status !== "running")) {
      return;
    }
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [scan]);

  useEffect(() => {
    if (!scan || scan.status !== "completed") return;
    const prefs = loadUiPreferences();
    if (!prefs.autoRedirectOnComplete) return;

    const timer = setTimeout(() => {
      router.replace(`/scans/${encodeURIComponent(scan.id)}/results`);
    }, 1500);
    return () => clearTimeout(timer);
  }, [router, scan]);

  async function handleRescan() {
    if (!scan) return;
    setIsRescanning(true);
    try {
      const response = await createScan(scan.targetUrl);
      toast.success("New scan queued");
      router.push(`/scans/${encodeURIComponent(response.scan.id)}/progress`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to queue new scan."
      );
      setIsRescanning(false);
    }
  }

  if (isLoading && !scan) {
    return (
      <div className="space-y-6" role="status" aria-label="Loading scan progress">
        <Skeleton className="h-20 w-full rounded-xl" />
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
        <Skeleton className="h-44 w-full rounded-xl" />
      </div>
    );
  }

  if (error && !scan) {
    return (
      <div className="space-y-6">
        <PageHeader title="Scan Progress" />
        <ErrorState
          title="Unable to load scan"
          message={error}
          onRetry={refetch}
          action={
            <Button variant="brand" size="sm" asChild>
              <Link href="/scans">Back to Scan History</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (!scan) return null;

  const createdMs = new Date(scan.createdAt).getTime();
  const elapsedSeconds = Number.isNaN(createdMs)
    ? 0
    : Math.max(0, Math.floor((nowMs - createdMs) / 1000));
  const nextAttemptMs = scan.nextAttemptAt
    ? new Date(scan.nextAttemptAt).getTime()
    : null;
  const retryCountdown =
    scan.status === "pending" && nextAttemptMs && nextAttemptMs > nowMs
      ? Math.ceil((nextAttemptMs - nowMs) / 1000)
      : null;

  return (
    <div className="animate-fade-in-up space-y-6">
      <PageHeader
        title="Scan Progress"
        badge={<ScanStatusBadge status={scan.status} />}
        description={scan.targetUrl}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={refetch}
              disabled={isLoading}
            >
              <RefreshCw
                className={isLoading ? "size-3.5 animate-spin" : "size-3.5"}
                aria-hidden="true"
              />
              Refresh
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/scans/${encodeURIComponent(scan.id)}`}>
                View Details
              </Link>
            </Button>
            {scan.status === "completed" && (
              <Button variant="brand" size="sm" asChild>
                <Link href={`/scans/${encodeURIComponent(scan.id)}/results`}>
                  <FileBarChart2 className="size-3.5" aria-hidden="true" />
                  Open Report
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </Button>
            )}
          </>
        }
      />

      <ScanProgressStepper
        status={scan.status}
        attempts={scan.attempts}
        errorMessage={scan.errorMessage}
      />

      {scan.errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/[0.08] p-4 text-sm text-rose-200"
        >
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0 text-rose-400"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="font-medium text-rose-100">
              {scan.status === "failed"
                ? "Audit failed"
                : "Previous attempt encountered an error"}
            </p>
            <p className="text-xs leading-relaxed text-rose-200/85">
              {scan.errorMessage}
            </p>
            {retryCountdown !== null && (
              <p className="text-xs text-violet-300">
                Next automatic retry in{" "}
                <span className="font-mono font-semibold tabular-nums">
                  {retryCountdown}s
                </span>
                .
              </p>
            )}
          </div>
        </div>
      )}

      <Card className="surface-glass rounded-2xl">
        <CardHeader className="pb-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base text-white">
                Queue &amp; Execution Telemetry
              </CardTitle>
              <CardDescription>
                Live fields reported by the Express background scan queue.
              </CardDescription>
            </div>
            {isPolling && (
              <div className="flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300">
                <Loader2 className="size-3 animate-spin" aria-hidden="true" />
                Polling live
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-border/70 bg-background/40 p-4">
            <p className="text-xs text-muted-foreground">Target URL</p>
            <a
              href={scan.targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 flex items-center gap-1.5 truncate font-mono text-xs text-blue-300 hover:underline"
            >
              <span className="truncate">{scan.targetUrl}</span>
              <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
            </a>
          </div>

          <div className="rounded-xl border border-border/70 bg-background/40 p-4">
            <p className="text-xs text-muted-foreground">Attempts</p>
            <p className="mt-1 font-mono text-lg font-semibold text-white tabular-nums">
              {scan.attempts}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                / {MAX_ATTEMPTS}
              </span>
            </p>
          </div>

          <div className="rounded-xl border border-border/70 bg-background/40 p-4">
            <p className="text-xs text-muted-foreground">
              {scan.status === "completed" || scan.status === "failed"
                ? "Finished"
                : "Elapsed Since Queued"}
            </p>
            <p className="mt-1 font-mono text-lg font-semibold text-white tabular-nums">
              {scan.scannedAt
                ? format(new Date(scan.scannedAt), "HH:mm:ss")
                : `${elapsedSeconds}s`}
            </p>
          </div>

          <div className="rounded-xl border border-border/70 bg-background/40 p-4">
            <p className="text-xs text-muted-foreground">Last Checked</p>
            <p className="mt-1 text-sm font-medium text-slate-200">
              {lastUpdated
                ? formatDistanceToNow(lastUpdated, { addSuffix: true })
                : "Just now"}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        {scan.status === "completed" && (
          <Button variant="brand" size="lg" asChild>
            <Link href={`/scans/${encodeURIComponent(scan.id)}/results`}>
              <FileBarChart2 className="size-4" aria-hidden="true" />
              View Accessibility Report
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        )}

        {scan.status === "failed" && (
          <Button
            variant="brand"
            size="lg"
            onClick={handleRescan}
            disabled={isRescanning}
          >
            {isRescanning ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <RotateCcw className="size-4" aria-hidden="true" />
            )}
            Scan URL Again
          </Button>
        )}

        <Button variant="outline" size="lg" asChild>
          <Link href="/scans">Go to Scan History</Link>
        </Button>
      </div>
    </div>
  );
}
