"use client";

import Link from "next/link";
import { History, Plus, RefreshCw } from "lucide-react";
import { useScans } from "@/hooks/use-scans";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { TableSkeleton } from "@/components/shared/loading-skeleton";
import { ScansTable } from "@/components/scans/scans-table";
import { Button } from "@/components/ui/button";

export default function ScanHistoryPage() {
  const { scans, isLoading, error, refetch } = useScans();

  return (
    <div className="animate-fade-in-up space-y-6">
      <PageHeader
        title="Scan History"
        description="Browse, filter, sort, and inspect all accessibility audits associated with your account."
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
                New Scan
              </Link>
            </Button>
          </>
        }
      />

      {isLoading ? (
        <TableSkeleton />
      ) : error ? (
        <ErrorState
          title="Failed to load scan history"
          message={error}
          onRetry={refetch}
        />
      ) : scans.length === 0 ? (
        <EmptyState
          icon={History}
          title="Your scan history is empty"
          description="Once you submit a website URL, every queued, running, completed, and failed audit will be listed here."
          action={
            <Button variant="brand" size="lg" asChild>
              <Link href="/scans/new">
                <Plus className="size-4" aria-hidden="true" />
                Run Your First Audit
              </Link>
            </Button>
          }
        />
      ) : (
        <ScansTable scans={scans} />
      )}
    </div>
  );
}
