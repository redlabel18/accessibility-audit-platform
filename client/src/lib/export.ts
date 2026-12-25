import type { Finding, Scan } from "@/types";

function slugifyFilename(value: string): string {
  return (
    value
      .replace(/^https?:\/\//i, "")
      .replace(/[^a-zA-Z0-9.-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "accessibility-report"
  );
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * RFC-4180 CSV escaping with basic spreadsheet formula-injection neutralization.
 */
function escapeCsvCell(raw: string | number | null | undefined): string {
  let str = String(raw ?? "");
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportScanAsJson(scan: Scan, findings: Finding[]): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    scan: {
      id: scan.id,
      targetUrl: scan.targetUrl,
      pageTitle: scan.pageTitle,
      status: scan.status,
      scannedAt: scan.scannedAt,
      createdAt: scan.createdAt,
      attempts: scan.attempts,
      errorMessage: scan.errorMessage,
      summary: scan.summary,
    },
    findingsCount: findings.length,
    findings: findings.map((finding) => ({
      id: finding.id,
      ruleId: finding.ruleId,
      impact: finding.impact,
      description: finding.description,
      help: finding.help,
      helpUrl: finding.helpUrl,
      nodes: finding.nodes.map((node) => ({
        target: node.target,
        html: node.html,
        failureSummary: node.failureSummary,
      })),
    })),
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const filename = `a11y-report-${slugifyFilename(scan.targetUrl)}-${scan.id.slice(-6)}.json`;
  triggerDownload(blob, filename);
}

export function exportScanAsCsv(scan: Scan, findings: Finding[]): void {
  const headers = [
    "Scan ID",
    "Target URL",
    "Scanned At",
    "Rule ID",
    "Impact",
    "Description",
    "Help",
    "Help URL",
    "Affected Selectors",
    "HTML Snippet",
    "Failure Summary",
  ];

  const rows: string[][] = [];

  for (const finding of findings) {
    if (finding.nodes.length === 0) {
      rows.push([
        scan.id,
        scan.targetUrl,
        scan.scannedAt ?? "",
        finding.ruleId,
        finding.impact,
        finding.description,
        finding.help,
        finding.helpUrl,
        "",
        "",
        "",
      ]);
      continue;
    }

    for (const node of finding.nodes) {
      rows.push([
        scan.id,
        scan.targetUrl,
        scan.scannedAt ?? "",
        finding.ruleId,
        finding.impact,
        finding.description,
        finding.help,
        finding.helpUrl,
        node.target.join(" | "),
        node.html,
        node.failureSummary,
      ]);
    }
  }

  const csvLines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ];

  const blob = new Blob([`\uFEFF${csvLines.join("\r\n")}`], {
    type: "text/csv;charset=utf-8",
  });
  const filename = `a11y-report-${slugifyFilename(scan.targetUrl)}-${scan.id.slice(-6)}.csv`;
  triggerDownload(blob, filename);
}
