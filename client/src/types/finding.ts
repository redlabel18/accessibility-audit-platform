export type FindingImpact =
  | "critical"
  | "serious"
  | "moderate"
  | "minor"
  | "unknown";

export interface RawFindingNode {
  _id?: string;
  id?: string;
  target?: string[];
  html?: string;
  failureSummary?: string;
}

export interface FindingNode {
  id?: string;
  target: string[];
  html: string;
  failureSummary: string;
}

/**
 * Raw Mongoose document returned by GET /api/scans/:id/findings.
 */
export interface RawFinding {
  _id?: string;
  id?: string;
  scanId: string;
  ruleId: string;
  impact?: FindingImpact;
  description: string;
  help?: string;
  helpUrl?: string;
  nodes?: RawFindingNode[];
  createdAt: string;
  updatedAt: string;
  __v?: number;
}

/**
 * Normalized finding entity used across the frontend (`id` always populated).
 */
export interface Finding {
  id: string;
  scanId: string;
  ruleId: string;
  impact: FindingImpact;
  description: string;
  help: string;
  helpUrl: string;
  nodes: FindingNode[];
  createdAt: string;
  updatedAt: string;
}

export interface RawGetScanFindingsResponse {
  message: string;
  count: number;
  findings: RawFinding[];
}

export interface GetScanFindingsResponse {
  message: string;
  count: number;
  findings: Finding[];
}
