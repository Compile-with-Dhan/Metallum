export function formatDurationHms(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return [
    String(hours).padStart(2, "0"),
    String(minutes).padStart(2, "0"),
    String(seconds).padStart(2, "0"),
  ].join(":");
}

export function formatDurationMmSs(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function computeLiveWorkSeconds(
  session: {
    status: "active" | "on_break" | "submitted" | "flagged_stale";
    started_at: string;
    last_resumed_at: string | null;
    accumulated_seconds: number;
  },
  nowMs: number
): number {
  let total = Math.max(0, session.accumulated_seconds);
  if (session.status === "active") {
    const resumeSource = session.last_resumed_at ?? session.started_at;
    const resumeMs = Date.parse(resumeSource);
    if (Number.isFinite(resumeMs)) {
      total += Math.max(0, Math.floor((nowMs - resumeMs) / 1000));
    }
  }
  return total;
}

export function computeLiveBreakSeconds(
  session: {
    status: "active" | "on_break" | "submitted" | "flagged_stale";
    paused_at: string | null;
    total_break_seconds: number;
  },
  nowMs: number
): number {
  let total = Math.max(0, session.total_break_seconds);
  if (session.status === "on_break" && session.paused_at) {
    const pausedMs = Date.parse(session.paused_at);
    if (Number.isFinite(pausedMs)) {
      total += Math.max(0, Math.floor((nowMs - pausedMs) / 1000));
    }
  }
  return total;
}

export function formatRelativeSeen(
  iso: string | null,
  nowMs: number,
  neverLabel: string
): string {
  if (!iso) {
    return neverLabel;
  }
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) {
    return neverLabel;
  }
  const diffSec = Math.max(0, Math.floor((nowMs - ms) / 1000));
  if (diffSec < 60) {
    return "just now";
  }
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return `${diffMin}m ago`;
  }
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return `${diffHr}h ago`;
  }
  return new Date(ms).toISOString().slice(0, 10);
}

export function formatFileSize(bytes: number | null): string {
  if (bytes === null || !Number.isFinite(bytes) || bytes <= 0) {
    return "0 KB";
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  }
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}
