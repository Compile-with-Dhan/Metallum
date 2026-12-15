"use client";

import { useSyncExternalStore } from "react";

function subscribe(callback: () => void): () => void {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOfflineSnapshot(): boolean {
  return !navigator.onLine;
}

function getServerSnapshot(): boolean {
  return false;
}

export function NetworkStatusBanner() {
  const isOffline = useSyncExternalStore(
    subscribe,
    getOfflineSnapshot,
    getServerSnapshot
  );

  if (!isOffline) {
    return null;
  }

  return (
    <aside
      role="status"
      aria-live="polite"
      className="rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-4 py-3 font-mono text-[12px] font-semibold text-[var(--color-accent)]"
    >
      OFFLINE // CONNECTION LOST — Your running timer is safely saved on the
      server. Reconnect to pause, upload proofs, or stop your session.
    </aside>
  );
}
