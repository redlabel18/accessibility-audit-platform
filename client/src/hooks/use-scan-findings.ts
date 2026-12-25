"use client";

import { useCallback, useEffect, useState } from "react";
import { getScanFindings } from "@/lib/api/scans";
import type { Finding } from "@/types";

interface UseScanFindingsResult {
  findings: Finding[];
  count: number;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useScanFindings(
  scanId: string,
  enabled = true
): UseScanFindingsResult {
  const [findings, setFindings] = useState<Finding[]>([]);
  const [count, setCount] = useState(0);
  const [isLoading, setIsLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const response = await getScanFindings(scanId, signal);
        if (signal?.aborted) return;
        setFindings(response.findings);
        setCount(response.count);
        setError(null);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "Failed to load scan findings."
        );
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [scanId]
  );

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();

    async function run() {
      await load(controller.signal);
    }

    run();
    return () => controller.abort();
  }, [enabled, load]);

  const refetch = useCallback(async () => {
    if (!enabled) return;
    setIsLoading(true);
    setError(null);
    await load();
  }, [enabled, load]);

  return {
    findings,
    count,
    isLoading: enabled ? isLoading : false,
    error,
    refetch,
  };
}
