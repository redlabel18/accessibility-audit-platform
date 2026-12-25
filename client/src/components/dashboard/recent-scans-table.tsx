import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { ArrowRight } from "lucide-react";
import { ScanStatusBadge } from "@/components/scans/scan-status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Scan } from "@/types";

interface RecentScansTableProps {
  scans: Scan[];
}

export function RecentScansTable({ scans }: RecentScansTableProps) {
  const recent = scans.slice(0, 6);

  return (
    <Card className="surface-glass rounded-2xl p-0">
      <CardHeader className="flex flex-row items-center justify-between gap-4 px-6 pt-6 pb-4">
        <div>
          <CardTitle className="text-base text-white">Recent Scans</CardTitle>
          <CardDescription>
            Latest audit requests ordered by creation time.
          </CardDescription>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/scans">
            View all
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </CardHeader>

      <CardContent className="px-0 pb-2">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-6">Target</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Violations</TableHead>
              <TableHead className="text-right">Nodes</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="pr-6 text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recent.map((scan) => {
              const primaryHref =
                scan.status === "completed"
                  ? `/scans/${encodeURIComponent(scan.id)}/results`
                  : scan.status === "pending" || scan.status === "running"
                    ? `/scans/${encodeURIComponent(scan.id)}/progress`
                    : `/scans/${encodeURIComponent(scan.id)}`;

              const primaryLabel =
                scan.status === "completed"
                  ? "Report"
                  : scan.status === "pending" || scan.status === "running"
                    ? "Progress"
                    : "Details";

              return (
                <TableRow key={scan.id}>
                  <TableCell className="max-w-[300px] pl-6">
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
                  <TableCell className="text-right font-mono text-sm text-muted-foreground tabular-nums">
                    {scan.status === "completed"
                      ? scan.summary.affectedNodes
                      : "—"}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(scan.createdAt), {
                      addSuffix: true,
                    })}
                  </TableCell>
                  <TableCell className="pr-6 text-right">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={primaryHref}>
                        {primaryLabel}
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
