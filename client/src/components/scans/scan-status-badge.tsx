import {
  CheckCircle2,
  Clock,
  Loader2,
  XCircle,
  AlertOctagon,
  AlertTriangle,
  Info,
  HelpCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { FindingImpact, ScanStatus } from "@/types";

const STATUS_CONFIG: Record<
  ScanStatus,
  {
    label: string;
    icon: typeof Clock;
    spin?: boolean;
  }
> = {
  pending: { label: "Queued", icon: Clock },
  running: { label: "Running", icon: Loader2, spin: true },
  completed: { label: "Completed", icon: CheckCircle2 },
  failed: { label: "Failed", icon: XCircle },
};

export function ScanStatusBadge({ status }: { status: ScanStatus }) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <Badge variant={status} className="capitalize">
      <Icon
        className={config.spin ? "size-3 animate-spin" : "size-3"}
        aria-hidden="true"
      />
      {config.label}
    </Badge>
  );
}

const IMPACT_CONFIG: Record<
  FindingImpact,
  { label: string; icon: typeof AlertOctagon }
> = {
  critical: { label: "Critical", icon: AlertOctagon },
  serious: { label: "Serious", icon: AlertTriangle },
  moderate: { label: "Moderate", icon: AlertTriangle },
  minor: { label: "Minor", icon: Info },
  unknown: { label: "Unknown", icon: HelpCircle },
};

export function SeverityBadge({ impact }: { impact: FindingImpact }) {
  const config = IMPACT_CONFIG[impact] ?? IMPACT_CONFIG.unknown;
  const Icon = config.icon;

  return (
    <Badge variant={impact}>
      <Icon className="size-3" aria-hidden="true" />
      {config.label}
    </Badge>
  );
}
