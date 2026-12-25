export type ScanStatus = "pending" | "running" | "completed" | "failed";

export interface ScanSummary {
  totalViolations: number;
  affectedNodes: number;
  critical: number;
  serious: number;
  moderate: number;
  minor: number;
  unknown: number;
  incompleteCount: number;
}

/**
 * Exact shape returned by POST /api/scans (202 Accepted).
 */
export interface CreatedScan {
  id: string;
  targetUrl: string;
  status: ScanStatus;
}

export interface CreateScanPayload {
  url: string;
}

export interface CreateScanResponse {
  message: string;
  scan: CreatedScan;
}

/**
 * Raw Mongoose document returned by GET /api/scans and GET /api/scans/:id.
 * Backend returns `_id`, though `id` is kept optional for safe normalization.
 */
export interface RawScan {
  _id?: string;
  id?: string;
  userId: string;
  targetUrl: string;
  pageTitle?: string;
  status: ScanStatus;
  summary?: Partial<ScanSummary>;
  scannedAt?: string | null;
  errorMessage?: string | null;
  attempts?: number;
  nextAttemptAt?: string | null;
  lockedAt?: string | null;
  lockExpiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
  __v?: number;
}

/**
 * Normalized scan entity used across the frontend (`id` always populated).
 */
export interface Scan {
  id: string;
  userId: string;
  targetUrl: string;
  pageTitle: string;
  status: ScanStatus;
  summary: ScanSummary;
  scannedAt: string | null;
  errorMessage: string | null;
  attempts: number;
  nextAttemptAt: string | null;
  lockedAt: string | null;
  lockExpiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RawGetAllScansResponse {
  message: string;
  count: number;
  scans: RawScan[];
}

export interface GetAllScansResponse {
  message: string;
  count: number;
  scans: Scan[];
}

export interface RawGetScanByIdResponse {
  message: string;
  scan: RawScan;
}

export interface GetScanByIdResponse {
  message: string;
  scan: Scan;
}

export interface ApiHealthResponse {
  status: string;
  service: string;
  timestamp: string;
}
