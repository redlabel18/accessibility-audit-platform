import {
  Activity,
  AlertOctagon,
  CheckCircle2,
  Layers,
  ScanSearch,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { DashboardMetrics } from "@/lib/analytics";

interface KpiGridProps {
  metrics: DashboardMetrics;
}

export function KpiGrid({ metrics }: KpiGridProps) {
  const cards = [
    {
      label: "Total Scans",
      value: metrics.totalScans,
      hint: "All recorded audit requests",
      icon: ScanSearch,
      iconBg: "bg-blue-500/15 text-blue-400 border-blue-500/25",
    },
    {
      label: "Completed Scans",
      value: metrics.completedScans,
      hint: "Audits with saved reports",
      icon: CheckCircle2,
      iconBg: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
    },
    {
      label: "In Progress",
      value: metrics.inProgressScans,
      hint: `${metrics.pendingScans} queued · ${metrics.runningScans} running`,
      icon: Activity,
      iconBg: "bg-cyan-500/15 text-cyan-400 border-cyan-500/25",
    },
    {
      label: "Failed Scans",
      value: metrics.failedScans,
      hint: "Audits that ended with an error",
      icon: XCircle,
      iconBg: "bg-rose-500/15 text-rose-400 border-rose-500/25",
    },
    {
      label: "Total Violations",
      value: metrics.totalViolations,
      hint: `${metrics.criticalViolations} critical · ${metrics.seriousViolations} serious`,
      icon: AlertOctagon,
      iconBg: "bg-purple-500/15 text-purple-400 border-purple-500/25",
    },
    {
      label: "Affected Nodes",
      value: metrics.totalAffectedNodes,
      hint: `${metrics.incompleteChecks} incomplete checks recorded`,
      icon: Layers,
      iconBg: "bg-orange-500/15 text-orange-400 border-orange-500/25",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="surface-glass group relative overflow-hidden rounded-2xl p-5 transition-colors hover:border-slate-500/30"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  {card.label}
                </p>
                <p className="font-mono text-3xl font-semibold tracking-tight text-white tabular-nums">
                  {card.value}
                </p>
              </div>
              <div
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-xl border",
                  card.iconBg
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">{card.hint}</p>
          </div>
        );
      })}
    </div>
  );
}
