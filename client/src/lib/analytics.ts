import { format } from "date-fns";
import type { FindingImpact, Scan } from "@/types";

export interface DashboardMetrics {
  totalScans: number;
  completedScans: number;
  failedScans: number;
  inProgressScans: number;
  pendingScans: number;
  runningScans: number;
  totalViolations: number;
  totalAffectedNodes: number;
  criticalViolations: number;
  seriousViolations: number;
  moderateViolations: number;
  minorViolations: number;
  unknownViolations: number;
  incompleteChecks: number;
}

export interface SeverityDatum {
  severity: FindingImpact;
  label: string;
  count: number;
  color: string;
}

export interface ActivityDatum {
  dateKey: string;
  label: string;
  scans: number;
  completed: number;
  failed: number;
  violations: number;
}

export const SEVERITY_META: Record<
  FindingImpact,
  { label: string; color: string; order: number }
> = {
  critical: { label: "Critical", color: "#f43f5e", order: 0 },
  serious: { label: "Serious", color: "#f97316", order: 1 },
  moderate: { label: "Moderate", color: "#eab308", order: 2 },
  minor: { label: "Minor", color: "#38bdf8", order: 3 },
  unknown: { label: "Unknown", color: "#94a3b8", order: 4 },
};

/**
 * Computes real aggregate metrics strictly from backend `Scan[]`.
 * Never invents scores or synthetic estimates.
 */
export function computeDashboardMetrics(scans: Scan[]): DashboardMetrics {
  const metrics: DashboardMetrics = {
    totalScans: scans.length,
    completedScans: 0,
    failedScans: 0,
    inProgressScans: 0,
    pendingScans: 0,
    runningScans: 0,
    totalViolations: 0,
    totalAffectedNodes: 0,
    criticalViolations: 0,
    seriousViolations: 0,
    moderateViolations: 0,
    minorViolations: 0,
    unknownViolations: 0,
    incompleteChecks: 0,
  };

  for (const scan of scans) {
    if (scan.status === "completed") {
      metrics.completedScans += 1;
      metrics.totalViolations += scan.summary.totalViolations;
      metrics.totalAffectedNodes += scan.summary.affectedNodes;
      metrics.criticalViolations += scan.summary.critical;
      metrics.seriousViolations += scan.summary.serious;
      metrics.moderateViolations += scan.summary.moderate;
      metrics.minorViolations += scan.summary.minor;
      metrics.unknownViolations += scan.summary.unknown;
      metrics.incompleteChecks += scan.summary.incompleteCount;
    } else if (scan.status === "failed") {
      metrics.failedScans += 1;
    } else if (scan.status === "pending") {
      metrics.pendingScans += 1;
      metrics.inProgressScans += 1;
    } else if (scan.status === "running") {
      metrics.runningScans += 1;
      metrics.inProgressScans += 1;
    }
  }

  return metrics;
}

export function buildSeverityDistribution(
  metrics: Pick<
    DashboardMetrics,
    | "criticalViolations"
    | "seriousViolations"
    | "moderateViolations"
    | "minorViolations"
    | "unknownViolations"
  >
): SeverityDatum[] {
  return [
    {
      severity: "critical",
      label: "Critical",
      count: metrics.criticalViolations,
      color: SEVERITY_META.critical.color,
    },
    {
      severity: "serious",
      label: "Serious",
      count: metrics.seriousViolations,
      color: SEVERITY_META.serious.color,
    },
    {
      severity: "moderate",
      label: "Moderate",
      count: metrics.moderateViolations,
      color: SEVERITY_META.moderate.color,
    },
    {
      severity: "minor",
      label: "Minor",
      count: metrics.minorViolations,
      color: SEVERITY_META.minor.color,
    },
    {
      severity: "unknown",
      label: "Unknown",
      count: metrics.unknownViolations,
      color: SEVERITY_META.unknown.color,
    },
  ];
}

export function buildScanSeveritySeries(scan: Scan): SeverityDatum[] {
  return [
    {
      severity: "critical",
      label: "Critical",
      count: scan.summary.critical,
      color: SEVERITY_META.critical.color,
    },
    {
      severity: "serious",
      label: "Serious",
      count: scan.summary.serious,
      color: SEVERITY_META.serious.color,
    },
    {
      severity: "moderate",
      label: "Moderate",
      count: scan.summary.moderate,
      color: SEVERITY_META.moderate.color,
    },
    {
      severity: "minor",
      label: "Minor",
      count: scan.summary.minor,
      color: SEVERITY_META.minor.color,
    },
    {
      severity: "unknown",
      label: "Unknown",
      count: scan.summary.unknown,
      color: SEVERITY_META.unknown.color,
    },
  ];
}

/**
 * Groups scans by real calendar day from `createdAt` (no zero-filled fake dates
 * when there are no scans).
 */
export function buildActivitySeries(scans: Scan[]): ActivityDatum[] {
  const buckets = new Map<string, ActivityDatum>();

  for (const scan of scans) {
    const date = new Date(scan.createdAt);
    if (Number.isNaN(date.getTime())) continue;

    const dateKey = format(date, "yyyy-MM-dd");
    const existing = buckets.get(dateKey) ?? {
      dateKey,
      label: format(date, "MMM d"),
      scans: 0,
      completed: 0,
      failed: 0,
      violations: 0,
    };

    existing.scans += 1;
    if (scan.status === "completed") {
      existing.completed += 1;
      existing.violations += scan.summary.totalViolations;
    } else if (scan.status === "failed") {
      existing.failed += 1;
    }

    buckets.set(dateKey, existing);
  }

  return Array.from(buckets.values()).sort((a, b) =>
    a.dateKey.localeCompare(b.dateKey)
  );
}
