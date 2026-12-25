"use client";

import { useEffect, useState } from "react";
import { getApiHealth } from "@/lib/api/scans";

export type ApiHealthStatus = "checking" | "online" | "offline";

export function useApiHealth(): ApiHealthStatus {
  const [status, setStatus] = useState<ApiHealthStatus>("checking");

  useEffect(() => {
    const controller = new AbortController();

    async function check() {
      try {
        const response = await getApiHealth(controller.signal);
        if (!controller.signal.aborted) {
          setStatus(response.status === "ok" ? "online" : "offline");
        }
      } catch {
        if (!controller.signal.aborted) {
          setStatus("offline");
        }
      }
    }

    check();
    return () => controller.abort();
  }, []);

  return status;
}
