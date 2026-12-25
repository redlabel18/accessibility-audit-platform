"use client";

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { SeverityDatum } from "@/lib/analytics";

interface SeverityDistributionChartProps {
  data: SeverityDatum[];
}

export function SeverityDistributionChart({
  data,
}: SeverityDistributionChartProps) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  const nonZero = data.filter((item) => item.count > 0);

  return (
    <Card className="surface-glass rounded-2xl">
      <CardHeader className="pb-2">
        <CardTitle className="text-base text-white">
          Severity Distribution
        </CardTitle>
        <CardDescription>
          Aggregate violation counts across all completed scans.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        {total === 0 ? (
          <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground">
            No violations recorded yet
          </div>
        ) : (
          <div className="relative h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={nonZero}
                  dataKey="count"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={84}
                  paddingAngle={2}
                  stroke="rgba(6,9,19,0.9)"
                  strokeWidth={2}
                >
                  {nonZero.map((entry) => (
                    <Cell key={entry.severity} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: "#0e1528",
                    borderColor: "rgba(148,163,184,0.18)",
                    borderRadius: "10px",
                    fontSize: "12px",
                    color: "#f1f5f9",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-2xl font-semibold text-white tabular-nums">
                {total}
              </span>
              <span className="text-[11px] text-muted-foreground">
                Total rules
              </span>
            </div>
          </div>
        )}

        <ul className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
          {data.map((item) => (
            <li
              key={item.severity}
              className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-background/40 px-2.5 py-1.5"
            >
              <span className="flex items-center gap-1.5 text-slate-300">
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                {item.label}
              </span>
              <span className="font-mono font-semibold text-white tabular-nums">
                {item.count}
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
