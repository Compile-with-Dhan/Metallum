"use client";

import { useEffect } from "react";

const HEARTBEAT_INTERVAL_MS = 60_000;

export function WorkspaceHeartbeat() {
  useEffect(() => {
    let cancelled = false;

    async function sendHeartbeat() {
      if (cancelled || document.hidden) {
        return;
      }
      try {
        await fetch("/api/workspace/heartbeat", {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
        });
      } catch {
        return;
      }
    }

    void sendHeartbeat();

    const intervalId = window.setInterval(() => {
      void sendHeartbeat();
    }, HEARTBEAT_INTERVAL_MS);

    function handleVisibilityChange() {
      if (!document.hidden) {
        void sendHeartbeat();
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return null;
}
