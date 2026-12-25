"use client";

import { ChevronDown, ExternalLink, HelpCircle, Layers } from "lucide-react";
import { SeverityBadge } from "@/components/scans/scan-status-badge";
import { NodeSnippetBlock } from "@/components/scans/node-snippet-block";
import { cn } from "@/lib/utils";
import type { Finding } from "@/types";

interface FindingCardProps {
  finding: Finding;
  expanded: boolean;
  onToggle: () => void;
}

export function FindingCard({ finding, expanded, onToggle }: FindingCardProps) {
  const safeHelpUrl =
    finding.helpUrl &&
    (finding.helpUrl.startsWith("https://") ||
      finding.helpUrl.startsWith("http://"))
      ? finding.helpUrl
      : null;

  return (
    <article
      className={cn(
        "surface-glass overflow-hidden rounded-2xl transition-colors",
        expanded && "border-blue-500/30"
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="flex w-full cursor-pointer items-start justify-between gap-4 p-5 text-left transition-colors outline-none hover:bg-white/[0.02] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <SeverityBadge impact={finding.impact} />
            <code className="rounded-md border border-slate-500/25 bg-white/[0.04] px-2 py-0.5 font-mono text-xs font-medium text-slate-200">
              {finding.ruleId}
            </code>
            <span className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-background/50 px-2 py-0.5 text-xs text-muted-foreground tabular-nums">
              <Layers className="size-3" aria-hidden="true" />
              {finding.nodes.length}{" "}
              {finding.nodes.length === 1 ? "element" : "elements"}
            </span>
          </div>

          <h3 className="text-sm leading-snug font-semibold text-white sm:text-base">
            {finding.help || finding.description}
          </h3>

          {finding.help && finding.description !== finding.help && (
            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {finding.description}
            </p>
          )}
        </div>

        <div className="mt-1 flex shrink-0 items-center justify-center rounded-lg border border-border/70 bg-background/50 p-1.5 text-muted-foreground">
          <ChevronDown
            className={cn(
              "size-4 transition-transform duration-200",
              expanded && "rotate-180 text-blue-400"
            )}
            aria-hidden="true"
          />
        </div>
      </button>

      {expanded && (
        <div className="space-y-4 border-t border-border/70 bg-background/30 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-white/[0.02] px-4 py-3">
            <div className="flex items-start gap-2.5 text-xs text-slate-300">
              <HelpCircle
                className="mt-0.5 size-4 shrink-0 text-blue-400"
                aria-hidden="true"
              />
              <span className="leading-relaxed">
                {finding.help || finding.description}
              </span>
            </div>

            {safeHelpUrl && (
              <a
                href={safeHelpUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-1.5 text-xs font-medium text-blue-300 transition-colors hover:bg-blue-500/20"
              >
                Remediation Guide
                <ExternalLink className="size-3" aria-hidden="true" />
              </a>
            )}
          </div>

          {finding.nodes.length > 0 ? (
            <div className="space-y-3">
              <h4 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Affected HTML Elements ({finding.nodes.length})
              </h4>
              {finding.nodes.map((node, index) => (
                <NodeSnippetBlock
                  key={node.id ?? `${finding.id}-node-${index}`}
                  node={node}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              No individual HTML nodes were recorded for this violation.
            </p>
          )}
        </div>
      )}
    </article>
  );
}
