"use client";

import { useMemo, useState } from "react";
import {
  ChevronsDownUp,
  ChevronsUpDown,
  Search,
  FilterX,
} from "lucide-react";
import { FindingCard } from "@/components/scans/finding-card";
import { SEVERITY_META } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { Finding, FindingImpact } from "@/types";

type ImpactFilter = "all" | FindingImpact;
type SortOption = "severity" | "nodes" | "rule";

interface FindingsListProps {
  findings: Finding[];
}

const IMPACT_ORDER: FindingImpact[] = [
  "critical",
  "serious",
  "moderate",
  "minor",
  "unknown",
];

export function FindingsList({ findings }: FindingsListProps) {
  const [search, setSearch] = useState("");
  const [impactFilter, setImpactFilter] = useState<ImpactFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("severity");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(findings.slice(0, 1).map((f) => f.id))
  );

  const impactCounts = useMemo(() => {
    const counts: Record<ImpactFilter, number> = {
      all: findings.length,
      critical: 0,
      serious: 0,
      moderate: 0,
      minor: 0,
      unknown: 0,
    };
    for (const f of findings) {
      counts[f.impact] = (counts[f.impact] ?? 0) + 1;
    }
    return counts;
  }, [findings]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    const list = findings.filter((finding) => {
      if (impactFilter !== "all" && finding.impact !== impactFilter) {
        return false;
      }
      if (!query) return true;

      const haystack = [
        finding.ruleId,
        finding.description,
        finding.help,
        ...finding.nodes.flatMap((n) => [...n.target, n.html, n.failureSummary]),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });

    return [...list].sort((a, b) => {
      if (sortBy === "severity") {
        const diff =
          SEVERITY_META[a.impact].order - SEVERITY_META[b.impact].order;
        if (diff !== 0) return diff;
        return b.nodes.length - a.nodes.length;
      }
      if (sortBy === "nodes") {
        return b.nodes.length - a.nodes.length;
      }
      return a.ruleId.localeCompare(b.ruleId);
    });
  }, [findings, impactFilter, search, sortBy]);

  function toggleOne(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const allVisibleExpanded =
    filtered.length > 0 && filtered.every((f) => expandedIds.has(f.id));

  function toggleAllVisible() {
    if (allVisibleExpanded) {
      setExpandedIds(new Set());
    } else {
      setExpandedIds(new Set(filtered.map((f) => f.id)));
    }
  }

  return (
    <div className="space-y-4">
      {/* Controls bar */}
      <div className="surface-glass space-y-3 rounded-2xl p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              placeholder="Search rule ID, description, selector, or HTML snippet…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              aria-label="Search accessibility violations"
            />
          </div>

          <div className="flex items-center gap-2">
            <Select
              value={sortBy}
              onValueChange={(value) => setSortBy(value as SortOption)}
            >
              <SelectTrigger className="w-[175px]" aria-label="Sort violations">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="severity">Sort: Severity</SelectItem>
                <SelectItem value="nodes">Sort: Affected Nodes</SelectItem>
                <SelectItem value="rule">Sort: Rule ID</SelectItem>
              </SelectContent>
            </Select>

            <Button
              type="button"
              variant="outline"
              size="default"
              onClick={toggleAllVisible}
              disabled={filtered.length === 0}
              className="shrink-0"
            >
              {allVisibleExpanded ? (
                <>
                  <ChevronsDownUp className="size-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Collapse all</span>
                </>
              ) : (
                <>
                  <ChevronsUpDown className="size-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Expand all</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Severity pills */}
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter by severity"
        >
          {(["all", ...IMPACT_ORDER] as ImpactFilter[]).map((key) => {
            const active = impactFilter === key;
            const label = key === "all" ? "All" : SEVERITY_META[key].label;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setImpactFilter(key)}
                aria-pressed={active}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-primary/50 bg-primary/20 text-white"
                    : "border-border bg-background/40 text-muted-foreground hover:border-slate-500/40 hover:text-slate-200"
                )}
              >
                <span>{label}</span>
                <span className="rounded-full bg-white/[0.08] px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
                  {impactCounts[key]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results list */}
      {filtered.length === 0 ? (
        <div className="surface-glass flex flex-col items-center justify-center rounded-2xl px-6 py-12 text-center">
          <FilterX className="mb-3 size-8 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm font-medium text-white">
            No violations match your current filters
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Try clearing your search query or selecting another severity level.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => {
              setSearch("");
              setImpactFilter("all");
            }}
          >
            Reset filters
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground tabular-nums">
            Showing {filtered.length} of {findings.length} violations
          </p>
          {filtered.map((finding) => (
            <FindingCard
              key={finding.id}
              finding={finding}
              expanded={expandedIds.has(finding.id)}
              onToggle={() => toggleOne(finding.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
