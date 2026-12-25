"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { useScanPolling } from "@/hooks/use-scan-polling";
import { useScanFindings } from "@/hooks/use-scan-findings";
import { createScan } from "@/lib/api/scans";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { ReportSkeleton } from "@/components/shared/loading-skeleton";
import { ScanStatusBadge } from "@/components/scans/scan-status-badge";
import { ScanSummaryCards } from "@/components/scans/scan-summary-cards";
import { FindingsList } from "@/components/scans/findings-list";
import { ExportReportMenu } from "@/components/scans/export-report-menu";
import { Button } from "@/components/ui/button";

export default function ScanResultsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const scanId = typeof params?.id === "string" ? params.id : "";

  const {
    scan,
    isLoading: scanLoading,
    error: scanError,
    refetch: refetchScan,
  } = useScanPolling(scanId);

  const {
    findings,
    isLoading: findingsLoading,
    error: findingsError,
    refetch: refetchFindings,
  } = useScanFindings(scanId, scan?.status === "completed");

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

  if (scanLoading && !scan) {
    return (
      <div className="space-y-6">
        <PageHeader title="Accessibility Report" />
        <ReportSkeleton />
      </div>
    );
  }

  if (scanError && !scan) {
    return (
      <div className="space-y-6">
        <PageHeader title="Accessibility Report" />
        <ErrorState
          title="Unable to load scan report"
          message={scanError}
          onRetry={refetchScan}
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

  return (
    <div className="animate-fade-in-up space-y-6">
      <PageHeader
        title={scan.pageTitle || "Accessibility Report"}
        badge={<ScanStatusBadge status={scan.status} />}
        description={
          scan.scannedAt
            ? `Audited ${format(new Date(scan.scannedAt), "MMM d, yyyy 'at' HH:mm")}`
            : "Detailed axe-core violation report"
        }
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/scans/${encodeURIComponent(scan.id)}`}>
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                Scan Details
              </Link>
            </Button>
            {scan.status === "completed" && (
              <ExportReportMenu
                scan={scan}
                findings={findings}
                disabled={findingsLoading}
              />
            )}
            <Button
              variant="brand"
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

      {/* Audited URL bar */}
      <div className="surface-glass flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3">
        <a
          href={scan.targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-w-0 items-center gap-2 font-mono text-xs text-blue-300 hover:underline sm:text-sm"
        >
          <span className="truncate">{scan.targetUrl}</span>
          <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
        </a>
        <span className="font-mono text-xs text-muted-foreground">
          ID: {scan.id}
        </span>
      </div>

      {/* Non-completed states */}
      {(scan.status === "pending" || scan.status === "running") && (
        <EmptyState
          icon={Loader2}
          title="This scan is still in progress"
          description="Violations will appear here automatically once the scanner worker finishes auditing this page."
          action={
            <Button variant="brand" size="sm" asChild>
              <Link href={`/scans/${encodeURIComponent(scan.id)}/progress`}>
                Open Live Progress
              </Link>
            </Button>
          }
        />
      )}

      {scan.status === "failed" && (
        <ErrorState
          title="Scan failed before generating a report"
          message={
            scan.errorMessage ||
            "The scanner worker could not complete this audit."
          }
          action={
            <Button
              variant="brand"
              size="sm"
              onClick={handleRescan}
              disabled={isRescanning}
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Scan URL Again
            </Button>
          }
        />
      )}

      {scan.status === "completed" && (
        <>
          <ScanSummaryCards summary={scan.summary} />

          {findingsLoading ? (
            <ReportSkeleton />
          ) : findingsError ? (
            <ErrorState
              title="Failed to load violation findings"
              message={findingsError}
              onRetry={refetchFindings}
            />
          ) : findings.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="Zero axe-core violations detected"
              description="This automated audit did not detect any rule violations on the scanned page. Manual accessibility testing is still recommended for full WCAG coverage."
            />
          ) : (
            <FindingsList findings={findings} />
          )}
        </>
      )}
    </div>
  );
}
