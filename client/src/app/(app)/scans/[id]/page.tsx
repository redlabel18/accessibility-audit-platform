"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Clock,
  ExternalLink,
  FileBarChart2,
  Loader2,
  RotateCcw,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { useScanPolling } from "@/hooks/use-scan-polling";
import { useScanFindings } from "@/hooks/use-scan-findings";
import { createScan } from "@/lib/api/scans";
import { buildScanSeveritySeries } from "@/lib/analytics";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { CopyButton } from "@/components/shared/copy-button";
import {
  ScanStatusBadge,
  SeverityBadge,
} from "@/components/scans/scan-status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function formatTimestamp(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return format(date, "MMM d, yyyy · HH:mm:ss");
}

export default function ScanDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const scanId = typeof params?.id === "string" ? params.id : "";

  const { scan, isLoading, isPolling, error, refetch } = useScanPolling(scanId);
  const { findings, isLoading: findingsLoading } = useScanFindings(
    scanId,
    scan?.status === "completed"
  );
  const [isRescanning, setIsRescanning] = useState(false);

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
      <div className="space-y-6" role="status" aria-label="Loading scan details">
        <Skeleton className="h-20 w-full rounded-xl" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-72 w-full rounded-xl" />
          <Skeleton className="h-72 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (error && !scan) {
    return (
      <div className="space-y-6">
        <PageHeader title="Scan Details" />
        <ErrorState
          title="Unable to load scan details"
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

  const severitySeries = buildScanSeveritySeries(scan);
  const topFindings = findings.slice(0, 5);

  const lifecycleRows = [
    { label: "Queued (createdAt)", value: formatTimestamp(scan.createdAt) },
    { label: "Locked by Worker", value: formatTimestamp(scan.lockedAt) },
    { label: "Next Attempt Scheduled", value: formatTimestamp(scan.nextAttemptAt) },
    { label: "Completed / Scanned At", value: formatTimestamp(scan.scannedAt) },
    { label: "Last Updated", value: formatTimestamp(scan.updatedAt) },
  ];

  return (
    <div className="animate-fade-in-up space-y-6">
      <PageHeader
        title={scan.pageTitle || "Scan Details"}
        badge={<ScanStatusBadge status={scan.status} />}
        description={scan.targetUrl}
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link href="/scans">
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                History
              </Link>
            </Button>
            {(scan.status === "pending" || scan.status === "running") && (
              <Button variant="outline" size="sm" asChild>
                <Link href={`/scans/${encodeURIComponent(scan.id)}/progress`}>
                  <Activity className="size-3.5" aria-hidden="true" />
                  Live Progress
                </Link>
              </Button>
            )}
            {scan.status === "completed" && (
              <Button variant="brand" size="sm" asChild>
                <Link href={`/scans/${encodeURIComponent(scan.id)}/results`}>
                  <FileBarChart2 className="size-3.5" aria-hidden="true" />
                  Full Report
                </Link>
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleRescan}
              disabled={isRescanning}
            >
              {isRescanning ? (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <RotateCcw className="size-3.5" aria-hidden="true" />
              )}
              Re-scan
            </Button>
          </>
        }
      />

      {isPolling && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-500/30 bg-cyan-500/[0.08] px-4 py-3 text-sm text-cyan-200">
          <div className="flex items-center gap-2.5">
            <Loader2 className="size-4 animate-spin text-cyan-400" aria-hidden="true" />
            <span>This audit is actively being processed in the background.</span>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/scans/${encodeURIComponent(scan.id)}/progress`}>
              Open Progress View
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      )}

      {scan.errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/[0.08] p-4 text-sm text-rose-200"
        >
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0 text-rose-400"
            aria-hidden="true"
          />
          <div>
            <p className="font-medium text-rose-100">Queue Error Message</p>
            <p className="mt-0.5 text-xs leading-relaxed text-rose-200/85">
              {scan.errorMessage}
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Metadata & Lifecycle */}
        <Card className="surface-glass rounded-2xl lg:col-span-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-white">
              <Clock className="size-4 text-blue-400" aria-hidden="true" />
              Scan Metadata &amp; Lifecycle
            </CardTitle>
            <CardDescription>
              Direct fields persisted in MongoDB for this audit.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-background/40 px-3.5 py-2.5">
                <dt className="text-xs text-muted-foreground">Scan ID</dt>
                <dd className="flex items-center gap-2">
                  <code className="font-mono text-xs text-slate-200">
                    {scan.id}
                  </code>
                  <CopyButton value={scan.id} size="icon-sm" label="Copy scan ID" />
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-background/40 px-3.5 py-2.5">
                <dt className="shrink-0 text-xs text-muted-foreground">
                  Target URL
                </dt>
                <dd className="min-w-0">
                  <a
                    href={scan.targetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 truncate font-mono text-xs text-blue-300 hover:underline"
                  >
                    <span className="truncate">{scan.targetUrl}</span>
                    <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                  </a>
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-background/40 px-3.5 py-2.5">
                <dt className="text-xs text-muted-foreground">Queue Attempts</dt>
                <dd className="font-mono text-xs font-semibold text-white tabular-nums">
                  {scan.attempts} / 3
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-background/40 px-3.5 py-2.5">
                <dt className="text-xs text-muted-foreground">Page Title</dt>
                <dd className="max-w-[260px] truncate text-xs text-slate-200">
                  {scan.pageTitle || "—"}
                </dd>
              </div>
            </dl>

            <div className="space-y-2 border-t border-border/60 pt-4">
              <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                Timestamps
              </p>
              <dl className="space-y-2">
                {lifecycleRows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-4 text-xs"
                  >
                    <dt className="text-muted-foreground">{row.label}</dt>
                    <dd className="font-mono text-slate-300 tabular-nums">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </CardContent>
        </Card>

        {/* Severity Breakdown Chart */}
        <Card className="surface-glass rounded-2xl lg:col-span-6">
          <CardHeader>
            <CardTitle className="text-base text-white">
              Violation Breakdown by Severity
            </CardTitle>
            <CardDescription>
              {scan.summary.totalViolations} violations affecting{" "}
              {scan.summary.affectedNodes} HTML elements ·{" "}
              {scan.summary.incompleteCount} incomplete checks
            </CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={severitySeries}
                layout="vertical"
                margin={{ top: 4, right: 20, bottom: 4, left: 8 }}
              >
                <XAxis
                  type="number"
                  allowDecimals={false}
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={76}
                  stroke="#cbd5e1"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <RechartsTooltip
                  cursor={{ fill: "rgba(148,163,184,0.06)" }}
                  contentStyle={{
                    backgroundColor: "#0e1528",
                    borderColor: "rgba(148,163,184,0.18)",
                    borderRadius: "10px",
                    fontSize: "12px",
                    color: "#f1f5f9",
                  }}
                />
                <Bar dataKey="count" radius={[0, 6, 6, 0]} maxBarSize={26}>
                  {severitySeries.map((entry) => (
                    <Cell key={entry.severity} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top violations preview */}
      {scan.status === "completed" && (
        <Card className="surface-glass rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="text-base text-white">
                Findings Preview
              </CardTitle>
              <CardDescription>
                Showing up to 5 recorded rules from this audit.
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/scans/${encodeURIComponent(scan.id)}/results`}>
                Open Full Report
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {findingsLoading ? (
              <div className="space-y-2.5">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : topFindings.length === 0 ? (
              <p className="py-4 text-sm text-muted-foreground">
                No violations were recorded for this scan.
              </p>
            ) : (
              <ul className="divide-y divide-border/60">
                {topFindings.map((finding) => (
                  <li
                    key={finding.id}
                    className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <SeverityBadge impact={finding.impact} />
                        <code className="font-mono text-xs text-slate-300">
                          {finding.ruleId}
                        </code>
                      </div>
                      <p className="truncate text-sm text-white">
                        {finding.help || finding.description}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                      {finding.nodes.length}{" "}
                      {finding.nodes.length === 1 ? "node" : "nodes"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
