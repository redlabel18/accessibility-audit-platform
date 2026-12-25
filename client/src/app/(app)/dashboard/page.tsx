"use client";

import Link from "next/link";
import { Plus, RefreshCw, ScanSearch } from "lucide-react";
import { useScans } from "@/hooks/use-scans";
import {
  buildActivitySeries,
  buildSeverityDistribution,
  computeDashboardMetrics,
} from "@/lib/analytics";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { DashboardSkeleton } from "@/components/shared/loading-skeleton";
import { KpiGrid } from "@/components/dashboard/kpi-grid";
import { SeverityDistributionChart } from "@/components/dashboard/severity-distribution-chart";
import { ScansActivityChart } from "@/components/dashboard/scans-activity-chart";
import { RecentScansTable } from "@/components/dashboard/recent-scans-table";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const { scans, isLoading, error, refetch } = useScans();

  const metrics = computeDashboardMetrics(scans);
  const severityData = buildSeverityDistribution(metrics);
  const activityData = buildActivitySeries(scans);

  return (
    <div className="animate-fade-in-up space-y-6">
      <PageHeader
        title="Dashboard"
        description="Real-time accessibility audit metrics derived directly from your backend scan history."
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
            <Button variant="brand" size="sm" asChild>
              <Link href="/scans/new">
                <Plus className="size-3.5" aria-hidden="true" />
                New Website Scan
              </Link>
            </Button>
          </>
        }
      />

      {isLoading ? (
        <DashboardSkeleton />
      ) : error ? (
        <ErrorState
          title="Failed to load dashboard data"
          message={error}
          onRetry={refetch}
        />
      ) : scans.length === 0 ? (
        <EmptyState
          icon={ScanSearch}
          title="No accessibility audits yet"
          description="Launch your first Playwright and axe-core scan to see real violation counts, severity breakdowns, and activity trends here."
          action={
            <Button variant="brand" size="lg" asChild>
              <Link href="/scans/new">
                <Plus className="size-4" aria-hidden="true" />
                Start Your First Scan
              </Link>
            </Button>
          }
        />
      ) : (
        <>
          <KpiGrid metrics={metrics} />

          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <ScansActivityChart data={activityData} />
            </div>
            <div className="lg:col-span-2">
              <SeverityDistributionChart data={severityData} />
            </div>
          </div>

          <RecentScansTable scans={scans} />
        </>
      )}
    </div>
  );
}
