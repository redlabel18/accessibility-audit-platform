"use client";

import { Download, FileJson, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { exportScanAsCsv, exportScanAsJson } from "@/lib/export";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Finding, Scan } from "@/types";

interface ExportReportMenuProps {
  scan: Scan;
  findings: Finding[];
  disabled?: boolean;
}

export function ExportReportMenu({
  scan,
  findings,
  disabled = false,
}: ExportReportMenuProps) {
  function handleJson() {
    exportScanAsJson(scan, findings);
    toast.success("Downloaded JSON report");
  }

  function handleCsv() {
    exportScanAsCsv(scan, findings);
    toast.success("Downloaded CSV report");
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={disabled}>
          <Download className="size-3.5" aria-hidden="true" />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel>Client-side export</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={handleJson}>
          <FileJson aria-hidden="true" />
          Export as JSON
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={handleCsv}>
          <FileSpreadsheet aria-hidden="true" />
          Export as CSV
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
