"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api-client";
import { getScanById } from "@/lib/api/scans";
import { loadUiPreferences } from "@/lib/preferences";
import type { Scan } from "@/types";

interface UseScanPollingResult {
  scan: Scan | null;
  isLoading: boolean;
  isPolling: boolean;
  error: string | null;
  errorStatus: number | null;
  lastUpdated: Date | null;
  refetch: () => Promise<void>;
}

export function useScanPolling(
  scanId: string,
  options: { pollIntervalMs?: number } = {}
): UseScanPollingResult {
  const [scan, setScan] = useState<Scan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPolling, setIsPolling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const fetchOnce = useCallback(
    async (signal?: AbortSignal): Promise<Scan | null> => {
      try {
        const response = await getScanById(scanId, signal);
        if (!mountedRef.current || signal?.aborted) return null;
        setScan(response.scan);
        setError(null);
        setErrorStatus(null);
        setLastUpdated(new Date());
        return response.scan;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return null;
        }
        if (!mountedRef.current) return null;
        const status = err instanceof ApiError ? err.status : null;
        setErrorStatus(status);
        setError(
          status === 404
            ? "Scan not found. It may not exist or belong to another account."
            : err instanceof Error
              ? err.message
              : "Failed to fetch scan status."
        );
        return null;
      } finally {
        if (mountedRef.current && !signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [scanId]
  );

  useEffect(() => {
    mountedRef.current = true;
    const controller = new AbortController();
    const interval =
      options.pollIntervalMs ?? loadUiPreferences().pollIntervalMs;

    async function run() {
      const latest = await fetchOnce(controller.signal);
      if (!mountedRef.current || controller.signal.aborted) return;

      const active =
        latest !== null &&
        (latest.status === "pending" || latest.status === "running");

      setIsPolling(active);
      if (active) {
        clearTimer();
        timerRef.current = setTimeout(run, interval);
      }
    }

    run();

    return () => {
      mountedRef.current = false;
      clearTimer();
      controller.abort();
    };
  }, [clearTimer, fetchOnce, options.pollIntervalMs]);

  const refetch = useCallback(async () => {
    clearTimer();
    setIsLoading(true);
    const latest = await fetchOnce();
    if (!mountedRef.current) return;

    const active =
      latest !== null &&
      (latest.status === "pending" || latest.status === "running");
    setIsPolling(active);

    if (active) {
      const interval =
        options.pollIntervalMs ?? loadUiPreferences().pollIntervalMs;
      timerRef.current = setTimeout(async function tick() {
        const next = await fetchOnce();
        if (!mountedRef.current) return;
        const stillActive =
          next !== null &&
          (next.status === "pending" || next.status === "running");
        setIsPolling(stillActive);
        if (stillActive) {
          timerRef.current = setTimeout(tick, interval);
        }
      }, interval);
    }
  }, [clearTimer, fetchOnce, options.pollIntervalMs]);

  return {
    scan,
    isLoading,
    isPolling,
    error,
    errorStatus,
    lastUpdated,
    refetch,
  };
}
