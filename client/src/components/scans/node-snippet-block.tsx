import { Code2, AlertCircle, Crosshair } from "lucide-react";
import { CopyButton } from "@/components/shared/copy-button";
import type { FindingNode } from "@/types";

interface NodeSnippetBlockProps {
  node: FindingNode;
  index: number;
}

export function NodeSnippetBlock({ node, index }: NodeSnippetBlockProps) {
  const selectorText = node.target.join(", ");

  return (
    <div className="space-y-3 rounded-xl border border-border/80 bg-[#070b15] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
          <span className="rounded bg-white/[0.06] px-2 py-0.5 font-mono text-[11px] text-slate-200 tabular-nums">
            Element #{index + 1}
          </span>
          {selectorText && (
            <span className="flex items-center gap-1 text-blue-300/90">
              <Crosshair className="size-3 shrink-0" aria-hidden="true" />
              Selector
            </span>
          )}
        </div>
        {selectorText && (
          <CopyButton value={selectorText} label="Copy selector" />
        )}
      </div>

      {node.target.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {node.target.map((selector, sIdx) => (
            <code
              key={`${selector}-${sIdx}`}
              className="max-w-full break-all rounded-md border border-blue-500/20 bg-blue-500/[0.08] px-2.5 py-1 font-mono text-xs text-blue-200"
            >
              {selector}
            </code>
          ))}
        </div>
      )}

      {node.html && (
        <div className="overflow-hidden rounded-lg border border-border/70 bg-[#04070e]">
          <div className="flex items-center justify-between border-b border-border/60 bg-white/[0.02] px-3 py-1.5">
            <span className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
              <Code2 className="size-3.5 text-purple-400" aria-hidden="true" />
              HTML Snippet
            </span>
            <CopyButton value={node.html} label="Copy HTML" />
          </div>
          <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-slate-200">
            <code>{node.html}</code>
          </pre>
        </div>
      )}

      {node.failureSummary && (
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/20 bg-amber-500/[0.06] px-3.5 py-2.5">
          <AlertCircle
            className="mt-0.5 size-3.5 shrink-0 text-amber-400"
            aria-hidden="true"
          />
          <p className="whitespace-pre-line text-xs leading-relaxed text-amber-100/90">
            {node.failureSummary}
          </p>
        </div>
      )}
    </div>
  );
}
