"use client";

import { useCallback, useEffect, useState } from "react";
import { getAllScans } from "@/lib/api/scans";
import type { Scan } from "@/types";

interface UseScansResult {
  scans: Scan[];
  count: number;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useScans(): UseScansResult {
  const [scans, setScans] = useState<Scan[]>([]);
  const [count, setCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadScans = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await getAllScans(signal);
      if (signal?.aborted) return;
      setScans(response.scans);
      setCount(response.count);
      setError(null);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Failed to load scans.");
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function run() {
      await loadScans(controller.signal);
    }

    run();
    return () => controller.abort();
  }, [loadScans]);

  const refetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    await loadScans();
  }, [loadScans]);

  return { scans, count, isLoading, error, refetch };
}
