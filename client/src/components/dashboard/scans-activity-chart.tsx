"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ActivityDatum } from "@/lib/analytics";

interface ScansActivityChartProps {
  data: ActivityDatum[];
}

export function ScansActivityChart({ data }: ScansActivityChartProps) {
  return (
    <Card className="surface-glass rounded-2xl">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="text-base text-white">
              Scan Activity &amp; Violations
            </CardTitle>
            <CardDescription>
              Grouped strictly by actual scan creation dates from the backend.
            </CardDescription>
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span
                className="size-2 rounded-full bg-blue-500"
                aria-hidden="true"
              />
              Scans
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className="size-2 rounded-full bg-purple-500"
                aria-hidden="true"
              />
              Violations
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="h-72 pt-2">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground">
            Activity will appear once scans are created
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
            >
              <defs>
                <linearGradient id="scansFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="violationsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(148,163,184,0.1)"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                stroke="#64748b"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                allowDecimals={false}
                stroke="#64748b"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <RechartsTooltip
                contentStyle={{
                  backgroundColor: "#0e1528",
                  borderColor: "rgba(148,163,184,0.18)",
                  borderRadius: "10px",
                  fontSize: "12px",
                  color: "#f1f5f9",
                }}
              />
              <Area
                type="monotone"
                dataKey="scans"
                name="Scans"
                stroke="#3b82f6"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#scansFill)"
              />
              <Area
                type="monotone"
                dataKey="violations"
                name="Violations"
                stroke="#8b5cf6"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#violationsFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
