"use client";

import { useEffect, useRef } from "react";

const HEARTBEAT_INTERVAL_MS = 60_000;
const HEARTBEAT_TIMEOUT_MS = 10_000;

export function WorkspaceHeartbeat() {
  const inFlightRef = useRef(false);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function sendHeartbeat() {
      if (
        cancelled ||
        document.hidden ||
        !navigator.onLine ||
        inFlightRef.current
      ) {
        return;
      }

      inFlightRef.current = true;
      const controller = new AbortController();
      controllerRef.current = controller;
      const timerId = window.setTimeout(() => {
        controller.abort();
      }, HEARTBEAT_TIMEOUT_MS);

      try {
        const response = await fetch("/api/workspace/heartbeat", {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
        });

        if (!cancelled && response.ok) {
          let serverNowIso = new Date().toISOString();
          try {
            const payload = (await response.json()) as {
              ok?: boolean;
              serverNowIso?: string;
            };
            if (typeof payload?.serverNowIso === "string") {
              serverNowIso = payload.serverNowIso;
            }
          } catch {
            serverNowIso = new Date().toISOString();
          }

          window.dispatchEvent(
            new CustomEvent("metallum-presence-ping", {
              detail: { serverNowIso },
            })
          );
        }
      } catch {
        return;
      } finally {
        window.clearTimeout(timerId);
        if (controllerRef.current === controller) {
          controllerRef.current = null;
        }
        inFlightRef.current = false;
      }
    }

    void sendHeartbeat();

    const intervalId = window.setInterval(() => {
      void sendHeartbeat();
    }, HEARTBEAT_INTERVAL_MS);

    function handleVisibilityChange() {
      if (!document.hidden && navigator.onLine) {
        void sendHeartbeat();
      }
    }

    function handleOnline() {
      if (!document.hidden) {
        void sendHeartbeat();
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("online", handleOnline);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("online", handleOnline);
      controllerRef.current?.abort();
      controllerRef.current = null;
      inFlightRef.current = false;
    };
  }, []);

  return null;
}
