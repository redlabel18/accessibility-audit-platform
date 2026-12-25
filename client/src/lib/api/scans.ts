import {
  apiRequest,
  normalizeFinding,
  normalizeScan,
} from "@/lib/api-client";
import type {
  ApiHealthResponse,
  CreateScanResponse,
  GetAllScansResponse,
  GetScanByIdResponse,
  GetScanFindingsResponse,
  RawGetAllScansResponse,
  RawGetScanByIdResponse,
  RawGetScanFindingsResponse,
} from "@/types";

export async function createScan(url: string): Promise<CreateScanResponse> {
  return apiRequest<CreateScanResponse>("/api/scans", {
    method: "POST",
    body: { url },
  });
}

export async function getAllScans(
  signal?: AbortSignal
): Promise<GetAllScansResponse> {
  const response = await apiRequest<RawGetAllScansResponse>("/api/scans", {
    method: "GET",
    signal,
  });

  return {
    message: response.message,
    count: response.count,
    scans: Array.isArray(response.scans)
      ? response.scans.map(normalizeScan)
      : [],
  };
}

export async function getScanById(
  scanId: string,
  signal?: AbortSignal
): Promise<GetScanByIdResponse> {
  const response = await apiRequest<RawGetScanByIdResponse>(
    `/api/scans/${encodeURIComponent(scanId)}`,
    {
      method: "GET",
      signal,
    }
  );

  return {
    message: response.message,
    scan: normalizeScan(response.scan),
  };
}

export async function getScanFindings(
  scanId: string,
  signal?: AbortSignal
): Promise<GetScanFindingsResponse> {
  const response = await apiRequest<RawGetScanFindingsResponse>(
    `/api/scans/${encodeURIComponent(scanId)}/findings`,
    {
      method: "GET",
      signal,
    }
  );

  return {
    message: response.message,
    count: response.count,
    findings: Array.isArray(response.findings)
      ? response.findings.map(normalizeFinding)
      : [],
  };
}

export async function getApiHealth(
  signal?: AbortSignal
): Promise<ApiHealthResponse> {
  return apiRequest<ApiHealthResponse>("/api/health", {
    method: "GET",
    signal,
    skipUnauthorizedHandler: true,
  });
}
