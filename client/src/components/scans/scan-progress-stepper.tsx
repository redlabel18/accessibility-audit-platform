import { CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ScanStatus } from "@/types";

interface ScanProgressStepperProps {
  status: ScanStatus;
  attempts: number;
  errorMessage: string | null;
}

const MAX_ATTEMPTS = 3;

export function ScanProgressStepper({
  status,
  attempts,
  errorMessage,
}: ScanProgressStepperProps) {
  const isRetrying = status === "pending" && attempts > 0 && Boolean(errorMessage);

  const steps = [
    {
      id: "queued",
      label: isRetrying ? "Requeued for Retry" : "Queued",
      description: isRetrying
        ? `Waiting for retry (attempt ${attempts} of ${MAX_ATTEMPTS} failed).`
        : "Accepted by API and waiting for the scanner worker.",
      state:
        status === "pending"
          ? "active"
          : "complete",
    },
    {
      id: "running",
      label: "Auditing Page",
      description:
        "Chromium opens the page through the proxy and runs axe-core checks.",
      state:
        status === "running"
          ? "active"
          : status === "completed" || status === "failed"
            ? "complete"
            : "upcoming",
    },
    {
      id: "terminal",
      label: status === "failed" ? "Scan Failed" : "Report Ready",
      description:
        status === "failed"
          ? "The audit could not be completed. Review the error below."
          : "Violations and affected HTML nodes saved to your history.",
      state:
        status === "completed"
          ? "complete"
          : status === "failed"
            ? "error"
            : "upcoming",
    },
  ] as const;

  return (
    <ol className="grid gap-4 md:grid-cols-3" aria-label="Scan progress steps">
      {steps.map((step, index) => (
        <li
          key={step.id}
          className={cn(
            "relative flex flex-col gap-2 rounded-xl border p-5 transition-colors",
            step.state === "active" &&
              "border-cyan-500/40 bg-cyan-500/[0.06] shadow-[0_0_24px_-12px_rgba(56,189,248,0.5)]",
            step.state === "complete" &&
              "border-emerald-500/30 bg-emerald-500/[0.05]",
            step.state === "error" &&
              "border-rose-500/35 bg-rose-500/[0.07]",
            step.state === "upcoming" &&
              "border-border/80 bg-white/[0.015] opacity-70"
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              Step {index + 1}
            </span>
            {step.state === "active" ? (
              status === "running" ? (
                <Loader2
                  className="size-4 animate-spin text-cyan-400"
                  aria-hidden="true"
                />
              ) : (
                <Clock
                  className="size-4 animate-pulse text-violet-400"
                  aria-hidden="true"
                />
              )
            ) : step.state === "complete" ? (
              <CheckCircle2
                className="size-4 text-emerald-400"
                aria-hidden="true"
              />
            ) : step.state === "error" ? (
              <XCircle className="size-4 text-rose-400" aria-hidden="true" />
            ) : (
              <Clock
                className="size-4 text-muted-foreground/60"
                aria-hidden="true"
              />
            )}
          </div>
          <h3 className="text-sm font-semibold text-white">{step.label}</h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {step.description}
          </p>
        </li>
      ))}
    </ol>
  );
}
