"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileBarChart2,
  Loader2,
  MoreHorizontal,
  RotateCcw,
  Search,
  FilterX,
} from "lucide-react";
import { toast } from "sonner";
import { createScan } from "@/lib/api/scans";
import { ScanStatusBadge } from "@/components/scans/scan-status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Scan, ScanStatus } from "@/types";

type StatusFilter = "all" | ScanStatus;
type SortKey =
  | "created_desc"
  | "created_asc"
  | "violations_desc"
  | "critical_desc"
  | "nodes_desc";

const PAGE_SIZE = 10;

interface ScansTableProps {
  scans: Scan[];
}

export function ScansTable({ scans }: ScansTableProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortBy, setSortBy] = useState<SortKey>("created_desc");
  const [page, setPage] = useState(1);
  const [rescanningId, setRescanningId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    const list = scans.filter((scan) => {
      if (statusFilter !== "all" && scan.status !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        scan.targetUrl.toLowerCase().includes(query) ||
        scan.pageTitle.toLowerCase().includes(query) ||
        scan.id.toLowerCase().includes(query)
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "created_asc":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        case "violations_desc":
          return b.summary.totalViolations - a.summary.totalViolations;
        case "critical_desc":
          return b.summary.critical - a.summary.critical;
        case "nodes_desc":
          return b.summary.affectedNodes - a.summary.affectedNodes;
        case "created_desc":
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });
  }, [scans, search, sortBy, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  async function handleRescan(scan: Scan) {
    setRescanningId(scan.id);
    try {
      const response = await createScan(scan.targetUrl);
      toast.success("New scan queued");
      router.push(`/scans/${encodeURIComponent(response.scan.id)}/progress`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to queue new scan."
      );
      setRescanningId(null);
    }
  }

  return (
    <div className="space-y-4">
      {/* Filter toolbar */}
      <div className="surface-glass flex flex-col gap-3 rounded-2xl p-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            placeholder="Filter by URL, page title, or scan ID…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9"
            aria-label="Filter scan history"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={statusFilter}
            onValueChange={(value) => {
              setStatusFilter(value as StatusFilter);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[155px]" aria-label="Filter by status">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Queued</SelectItem>
              <SelectItem value="running">Running</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={sortBy}
            onValueChange={(value) => setSortBy(value as SortKey)}
          >
            <SelectTrigger className="w-[190px]" aria-label="Sort scans">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="created_desc">Newest First</SelectItem>
              <SelectItem value="created_asc">Oldest First</SelectItem>
              <SelectItem value="violations_desc">Most Violations</SelectItem>
              <SelectItem value="critical_desc">Most Critical</SelectItem>
              <SelectItem value="nodes_desc">Most Affected Nodes</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Data table */}
      <div className="surface-glass overflow-hidden rounded-2xl">
        {pageItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <FilterX
              className="mb-3 size-8 text-muted-foreground"
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-white">
              No scans match your filters
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setPage(1);
              }}
            >
              Reset filters
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Website</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Violations</TableHead>
                <TableHead className="hidden text-right md:table-cell">
                  Critical / Serious
                </TableHead>
                <TableHead className="hidden text-right sm:table-cell">
                  Nodes
                </TableHead>
                <TableHead className="hidden lg:table-cell">Created</TableHead>
                <TableHead className="pr-5 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageItems.map((scan) => (
                <TableRow key={scan.id}>
                  <TableCell className="max-w-[300px] pl-5">
                    <Link
                      href={`/scans/${encodeURIComponent(scan.id)}`}
                      className="block truncate font-medium text-white hover:text-blue-300"
                    >
                      {scan.pageTitle || scan.targetUrl}
                    </Link>
                    <p className="truncate font-mono text-xs text-muted-foreground">
                      {scan.targetUrl}
                    </p>
                  </TableCell>
                  <TableCell>
                    <ScanStatusBadge status={scan.status} />
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm text-white tabular-nums">
                    {scan.status === "completed"
                      ? scan.summary.totalViolations
                      : "—"}
                  </TableCell>
                  <TableCell className="hidden text-right font-mono text-xs tabular-nums md:table-cell">
                    {scan.status === "completed" ? (
                      <span>
                        <span className="text-rose-300">
                          {scan.summary.critical}
                        </span>
                        <span className="mx-1 text-muted-foreground">/</span>
                        <span className="text-orange-300">
                          {scan.summary.serious}
                        </span>
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="hidden text-right font-mono text-sm text-muted-foreground tabular-nums sm:table-cell">
                    {scan.status === "completed"
                      ? scan.summary.affectedNodes
                      : "—"}
                  </TableCell>
                  <TableCell className="hidden whitespace-nowrap text-xs text-muted-foreground lg:table-cell">
                    {format(new Date(scan.createdAt), "MMM d, yyyy · HH:mm")}
                  </TableCell>
                  <TableCell className="pr-5 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Actions for ${scan.targetUrl}`}
                          disabled={rescanningId === scan.id}
                        >
                          {rescanningId === scan.id ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <MoreHorizontal className="size-4" />
                          )}
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/scans/${encodeURIComponent(scan.id)}`}>
                            <Eye aria-hidden="true" />
                            View Details
                          </Link>
                        </DropdownMenuItem>
                        {(scan.status === "pending" ||
                          scan.status === "running") && (
                          <DropdownMenuItem asChild>
                            <Link
                              href={`/scans/${encodeURIComponent(scan.id)}/progress`}
                            >
                              <Activity aria-hidden="true" />
                              Live Progress
                            </Link>
                          </DropdownMenuItem>
                        )}
                        {scan.status === "completed" && (
                          <DropdownMenuItem asChild>
                            <Link
                              href={`/scans/${encodeURIComponent(scan.id)}/results`}
                            >
                              <FileBarChart2 aria-hidden="true" />
                              Full Report
                            </Link>
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onSelect={() => handleRescan(scan)}>
                          <RotateCcw aria-hidden="true" />
                          Re-scan URL
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {/* Pagination */}
        {filtered.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 px-5 py-3.5 text-xs text-muted-foreground">
            <span className="tabular-nums">
              Showing {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filtered.length)} of{" "}
              {filtered.length} scans
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
              >
                <ChevronLeft className="size-3.5" aria-hidden="true" />
                Previous
              </Button>
              <span className="px-2 font-mono text-slate-300 tabular-nums">
                {safePage} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
              >
                Next
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
