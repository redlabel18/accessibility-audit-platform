import type {
  Finding,
  FindingNode,
  RawFinding,
  RawFindingNode,
  RawScan,
  Scan,
  ScanSummary,
} from "@/types";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");

export class ApiError extends Error {
  readonly status: number;
  readonly data: unknown;

  constructor(message: string, status: number, data: unknown = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isConflict(): boolean {
    return this.status === 409;
  }

  get isValidationError(): boolean {
    return this.status === 400;
  }
}

type UnauthorizedHandler = () => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;

/**
 * Allows AuthContext to react to 401 responses on protected requests
 * without introducing circular imports.
 */
export function setUnauthorizedHandler(
  handler: UnauthorizedHandler | null
): void {
  unauthorizedHandler = handler;
}

export interface ApiRequestOptions
  extends Omit<RequestInit, "body" | "credentials"> {
  body?: unknown;
  /**
   * Set to true for auth endpoints (login, register, logout, initial /me)
   * where a 401 should be handled locally rather than triggering global
   * session-expiration handling.
   */
  skipUnauthorizedHandler?: boolean;
}

function extractErrorMessage(data: unknown, fallback: string): string {
  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    if (typeof record.message === "string" && record.message.trim()) {
      return record.message;
    }
    if (typeof record.error === "string" && record.error.trim()) {
      return record.error;
    }
  }
  return fallback;
}

async function parseResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }

  try {
    const text = await response.text();
    return text || null;
  } catch {
    return null;
  }
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    body,
    headers,
    skipUnauthorizedHandler = false,
    cache = "no-store",
    ...rest
  } = options;

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;

  const requestHeaders = new Headers(headers);
  if (!requestHeaders.has("Accept")) {
    requestHeaders.set("Accept", "application/json");
  }

  let serializedBody: BodyInit | undefined;
  if (body !== undefined) {
    if (!requestHeaders.has("Content-Type")) {
      requestHeaders.set("Content-Type", "application/json");
    }
    serializedBody = JSON.stringify(body);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      headers: requestHeaders,
      body: serializedBody,
      credentials: "include",
      cache,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new ApiError(
      "Unable to reach the server. Please verify the API is running and try again.",
      0
    );
  }

  const data = await parseResponseBody(response);

  if (!response.ok) {
    if (response.status === 401 && !skipUnauthorizedHandler) {
      unauthorizedHandler?.();
    }

    const fallbackMessage =
      response.status >= 500
        ? "An unexpected server error occurred. Please try again."
        : `Request failed with status ${response.status}.`;

    throw new ApiError(
      extractErrorMessage(data, fallbackMessage),
      response.status,
      data
    );
  }

  return data as T;
}

/**
 * Resolves Mongoose `_id` or serialized `id` into a single consistent string ID.
 */
export function resolveEntityId(entity: { id?: string; _id?: string }): string {
  const resolved = entity.id ?? entity._id;
  if (!resolved || typeof resolved !== "string") {
    throw new ApiError("Server response is missing a required entity ID.", 502);
  }
  return resolved;
}

const DEFAULT_SUMMARY: ScanSummary = {
  totalViolations: 0,
  affectedNodes: 0,
  critical: 0,
  serious: 0,
  moderate: 0,
  minor: 0,
  unknown: 0,
  incompleteCount: 0,
};

export function normalizeScan(raw: RawScan): Scan {
  return {
    id: resolveEntityId(raw),
    userId: raw.userId,
    targetUrl: raw.targetUrl,
    pageTitle: raw.pageTitle ?? "",
    status: raw.status,
    summary: {
      totalViolations: raw.summary?.totalViolations ?? DEFAULT_SUMMARY.totalViolations,
      affectedNodes: raw.summary?.affectedNodes ?? DEFAULT_SUMMARY.affectedNodes,
      critical: raw.summary?.critical ?? DEFAULT_SUMMARY.critical,
      serious: raw.summary?.serious ?? DEFAULT_SUMMARY.serious,
      moderate: raw.summary?.moderate ?? DEFAULT_SUMMARY.moderate,
      minor: raw.summary?.minor ?? DEFAULT_SUMMARY.minor,
      unknown: raw.summary?.unknown ?? DEFAULT_SUMMARY.unknown,
      incompleteCount: raw.summary?.incompleteCount ?? DEFAULT_SUMMARY.incompleteCount,
    },
    scannedAt: raw.scannedAt ?? null,
    errorMessage: raw.errorMessage ?? null,
    attempts: raw.attempts ?? 0,
    nextAttemptAt: raw.nextAttemptAt ?? null,
    lockedAt: raw.lockedAt ?? null,
    lockExpiresAt: raw.lockExpiresAt ?? null,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

function normalizeFindingNode(raw: RawFindingNode): FindingNode {
  return {
    id: raw.id ?? raw._id,
    target: Array.isArray(raw.target) ? raw.target : [],
    html: raw.html ?? "",
    failureSummary: raw.failureSummary ?? "",
  };
}

export function normalizeFinding(raw: RawFinding): Finding {
  return {
    id: resolveEntityId(raw),
    scanId: raw.scanId,
    ruleId: raw.ruleId,
    impact: raw.impact ?? "unknown",
    description: raw.description,
    help: raw.help ?? "",
    helpUrl: raw.helpUrl ?? "",
    nodes: Array.isArray(raw.nodes)
      ? raw.nodes.map(normalizeFindingNode)
      : [],
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}
