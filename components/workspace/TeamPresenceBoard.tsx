"use client";

import { useEffect, useState, useTransition } from "react";
import { forceCloseStaleSessionAction } from "@/app/actions/workspace-timer";
import { workspaceContent } from "@/content/workspace";
import {
  computeLiveWorkSeconds,
  formatDurationHms,
  formatRelativeSeen,
} from "@/lib/workspace-format";
import type {
  PresenceState,
  TeamPresenceMember,
  WorkspaceDepartmentOption,
  WorkspaceEventOption,
} from "@/lib/workspace-types";

interface TeamPresenceBoardProps {
  serverNowIso: string;
  members: TeamPresenceMember[];
  departments: WorkspaceDepartmentOption[];
  events: WorkspaceEventOption[];
}

type FilterOption = "all" | PresenceState;

export function TeamPresenceBoard({
  serverNowIso,
  members,
  departments,
  events,
}: TeamPresenceBoardProps) {
  const [filter, setFilter] = useState<FilterOption>("all");
  const [confirmStaleId, setConfirmStaleId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const initialServerMs = Date.parse(serverNowIso) || 0;
  const [nowMs, setNowMs] = useState<number>(initialServerMs);

  useEffect(() => {
    const parsedServerMs = Date.parse(serverNowIso);
    const baseServerMs = Number.isFinite(parsedServerMs)
      ? parsedServerMs
      : Date.now();
    const offsetMs = baseServerMs - Date.now();

    const syncTick = () => setNowMs(Date.now() + offsetMs);
    const rafId = window.requestAnimationFrame(syncTick);
    const intervalId = window.setInterval(syncTick, 1000);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearInterval(intervalId);
    };
  }, [serverNowIso]);

  const copy = workspaceContent.presence;
  const roleLabels = workspaceContent.roleLabels;
  const deptNameBySlug = new Map(departments.map((d) => [d.slug, d.name]));
  const eventTitleBySlug = new Map(events.map((e) => [e.slug, e.title]));

  const counts: Record<FilterOption, number> = {
    all: members.length,
    working: members.filter((m) => m.presenceState === "working").length,
    on_break: members.filter((m) => m.presenceState === "on_break").length,
    online: members.filter((m) => m.presenceState === "online").length,
    offline: members.filter((m) => m.presenceState === "offline").length,
  };

  const visibleMembers =
    filter === "all"
      ? members
      : members.filter((member) => member.presenceState === filter);

  function handleForceClose(sessionId: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await forceCloseStaleSessionAction(sessionId);
      setConfirmStaleId(null);
      if (res.ok) {
        setFeedback({ ok: true, message: res.message });
      } else {
        setFeedback({ ok: false, message: res.error });
      }
    });
  }

  const filterButtons: Array<{ id: FilterOption; label: string }> = [
    { id: "all", label: copy.filters.all },
    { id: "working", label: copy.filters.working },
    { id: "on_break", label: copy.filters.on_break },
    { id: "online", label: copy.filters.online },
    { id: "offline", label: copy.filters.offline },
  ];

  return (
    <section className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
      <div className="space-y-1">
        <h2 className="font-display text-[24px] font-bold uppercase tracking-wide text-[var(--color-text)] sm:text-[28px]">
          {copy.heading}
        </h2>
        <p className="text-[13px] text-[var(--color-muted)]">{copy.subtitle}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {filterButtons.map((btn) => {
          const isSelected = filter === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id)}
              className={
                isSelected
                  ? "min-h-10 rounded-[4px] bg-[var(--color-accent)] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]"
                  : "min-h-10 rounded-[4px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-text)]"
              }
            >
              {btn.label} ({counts[btn.id]})
            </button>
          );
        })}
      </div>

      {feedback ? (
        <p
          role={feedback.ok ? "status" : "alert"}
          className={
            feedback.ok
              ? "font-mono text-[12px] font-semibold text-[var(--color-text)]"
              : "font-mono text-[12px] text-[var(--color-accent)]"
          }
        >
          {feedback.message}
        </p>
      ) : null}

      {visibleMembers.length > 0 ? (
        <div className="space-y-2.5">
          {visibleMembers.map((member) => {
            const active = member.activeSession;
            const liveWorkSeconds = active
              ? computeLiveWorkSeconds(
                  {
                    status: active.status,
                    started_at: active.started_at,
                    last_resumed_at: active.last_resumed_at,
                    accumulated_seconds: active.accumulated_seconds,
                  },
                  nowMs
                )
              : 0;
            const isConfirming = Boolean(active && confirmStaleId === active.id);

            return (
              <div
                key={member.email}
                className="flex flex-col justify-between gap-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="hud-wrap-anywhere text-[15px] font-semibold text-[var(--color-text)]">
                      {member.fullName ?? member.email}
                    </span>
                    <span className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--color-muted)]">
                      {roleLabels[member.role]}
                    </span>
                    <span
                      className={
                        member.presenceState === "working"
                          ? "rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--color-accent)]"
                          : member.presenceState === "on_break" ||
                              member.presenceState === "online"
                            ? "rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--color-text)]"
                            : "rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--color-muted)]"
                      }
                    >
                      {copy.badges[member.presenceState]}
                    </span>
                    {active?.isStale ? (
                      <span className="rounded-[4px] bg-[var(--color-accent)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--color-accent-text)]">
                        {copy.badges.stale}
                      </span>
                    ) : null}
                  </div>

                  <p className="hud-wrap-anywhere font-mono text-[12px] text-[var(--color-muted)]">
                    {member.email} ·{" "}
                    {active ? (
                      <>
                        {active.department_slug
                          ? `${deptNameBySlug.get(active.department_slug) ?? active.department_slug} · `
                          : ""}
                        {active.event_slug
                          ? `${eventTitleBySlug.get(active.event_slug) ?? active.event_slug} · `
                          : ""}
                        <span className="font-semibold tabular-nums text-[var(--color-text)]">
                          {formatDurationHms(liveWorkSeconds)}
                        </span>
                      </>
                    ) : (
                      <>
                        {copy.lastSeenPrefix}:{" "}
                        {formatRelativeSeen(
                          member.lastSeenAt,
                          nowMs,
                          copy.neverSeenLabel
                        )}
                      </>
                    )}
                  </p>
                </div>

                {active?.isStale ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {isConfirming ? (
                      <>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleForceClose(active.id)}
                          className="min-h-10 rounded-[6px] bg-[var(--color-accent)] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase text-[var(--color-accent-text)] disabled:opacity-60"
                        >
                          {isPending
                            ? copy.closingStaleLabel
                            : copy.confirmCloseStaleLabel}
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => setConfirmStaleId(null)}
                          className="min-h-10 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-[11px] text-[var(--color-muted)]"
                        >
                          {copy.cancelCloseStaleLabel}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => setConfirmStaleId(active.id)}
                        className="min-h-10 rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-[11px] font-semibold text-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[var(--color-accent-text)] disabled:opacity-60"
                      >
                        {copy.closeStaleLabel}
                      </button>
                    )}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-[14px] text-[var(--color-muted)]">
          {copy.emptyState}
        </p>
      )}
    </section>
  );
}
