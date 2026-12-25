import { cn } from "@/lib/utils";
import type { ScanSummary } from "@/types";

interface ScanSummaryCardsProps {
  summary: ScanSummary;
}

export function ScanSummaryCards({ summary }: ScanSummaryCardsProps) {
  const headline = [
    {
      label: "Total Violations",
      value: summary.totalViolations,
      accent: "text-white",
      ring: "border-blue-500/25 bg-blue-500/[0.06]",
    },
    {
      label: "Affected Elements",
      value: summary.affectedNodes,
      accent: "text-purple-200",
      ring: "border-purple-500/25 bg-purple-500/[0.06]",
    },
    {
      label: "Critical + Serious",
      value: summary.critical + summary.serious,
      accent: "text-rose-200",
      ring: "border-rose-500/25 bg-rose-500/[0.06]",
    },
    {
      label: "Incomplete Checks",
      value: summary.incompleteCount,
      accent: "text-cyan-200",
      ring: "border-cyan-500/25 bg-cyan-500/[0.06]",
      note: "Count only (details not stored by backend)",
    },
  ];

  const severities = [
    { label: "Critical", value: summary.critical, dot: "bg-rose-500" },
    { label: "Serious", value: summary.serious, dot: "bg-orange-500" },
    { label: "Moderate", value: summary.moderate, dot: "bg-yellow-500" },
    { label: "Minor", value: summary.minor, dot: "bg-sky-400" },
    { label: "Unknown", value: summary.unknown, dot: "bg-slate-400" },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {headline.map((item) => (
          <div
            key={item.label}
            className={cn(
              "rounded-xl border p-5 transition-colors",
              item.ring
            )}
          >
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {item.label}
            </p>
            <p
              className={cn(
                "mt-2 font-mono text-3xl font-semibold tabular-nums",
                item.accent
              )}
            >
              {item.value}
            </p>
            {item.note && (
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                {item.note}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="surface-glass grid grid-cols-2 gap-3 rounded-xl p-4 sm:grid-cols-5">
        {severities.map((sev) => (
          <div
            key={sev.label}
            className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-background/40 px-3.5 py-2.5"
          >
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span
                className={cn("size-2 shrink-0 rounded-full", sev.dot)}
                aria-hidden="true"
              />
              {sev.label}
            </div>
            <span className="font-mono text-sm font-semibold text-white tabular-nums">
              {sev.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
