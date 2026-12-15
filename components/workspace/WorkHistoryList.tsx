"use client";

import { workspaceContent } from "@/content/workspace";
import {
  formatDurationHms,
  formatDurationMmSs,
  formatFileSize,
} from "@/lib/workspace-format";
import type {
  WorkspaceDepartmentOption,
  WorkspaceEventOption,
  WorkspaceSessionRecord,
} from "@/lib/workspace-types";

interface WorkHistoryListProps {
  sessions: WorkspaceSessionRecord[];
  departments: WorkspaceDepartmentOption[];
  events: WorkspaceEventOption[];
}

function formatDate(iso: string | null): string {
  if (!iso) return "TBA";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toISOString().replace("T", " ").slice(0, 16);
}

export function WorkHistoryList({
  sessions,
  departments,
  events,
}: WorkHistoryListProps) {
  const copy = workspaceContent.history;
  const deptNameBySlug = new Map(departments.map((d) => [d.slug, d.name]));
  const eventTitleBySlug = new Map(events.map((e) => [e.slug, e.title]));

  return (
    <section className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
      <h2 className="font-display text-[24px] font-bold uppercase tracking-wide text-[var(--color-text)] sm:text-[28px]">
        {copy.heading}
      </h2>

      {sessions.length > 0 ? (
        <div className="space-y-3">
          {sessions.map((session) => {
            const statusLabel =
              session.status === "flagged_stale"
                ? copy.sessionStatusBadges.flagged_stale
                : copy.sessionStatusBadges.submitted;
            const reviewLabel = copy.reviewBadges[session.review_status];

            return (
              <article
                key={session.id}
                className="space-y-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[12px] text-[var(--color-muted)]">
                      {formatDate(session.ended_at ?? session.started_at)}
                    </span>
                    {session.department_slug ? (
                      <span className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-text)]">
                        {deptNameBySlug.get(session.department_slug) ??
                          session.department_slug}
                      </span>
                    ) : null}
                    {session.event_slug ? (
                      <span className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-accent)]">
                        {eventTitleBySlug.get(session.event_slug) ??
                          session.event_slug}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--color-muted)]">
                      {statusLabel}
                    </span>
                    <span
                      className={
                        session.review_status === "approved"
                          ? "rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--color-accent)]"
                          : session.review_status === "changes_requested"
                            ? "rounded-[4px] bg-[var(--color-accent)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--color-accent-text)]"
                            : "rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--color-text)]"
                      }
                    >
                      {reviewLabel}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 font-mono text-[12px]">
                  <span className="text-[var(--color-text)]">
                    {copy.workTimeLabel}:{" "}
                    <strong className="tabular-nums">
                      {formatDurationHms(session.accumulated_seconds)}
                    </strong>
                  </span>
                  <span className="text-[var(--color-muted)]">
                    {copy.breakTimeLabel}:{" "}
                    <span className="tabular-nums">
                      {session.total_break_seconds >= 3600
                        ? formatDurationHms(session.total_break_seconds)
                        : formatDurationMmSs(session.total_break_seconds)}
                    </span>
                  </span>
                </div>

                <p className="text-[14px] text-[var(--color-text)]">
                  {session.work_summary ?? copy.noSummaryLabel}
                </p>

                {session.submissions.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] uppercase text-[var(--color-muted)]">
                      {copy.proofLinksLabel}:
                    </span>
                    {session.submissions.map((item) =>
                      item.kind === "file" ? (
                        <a
                          key={item.id}
                          href={`/api/workspace/submissions/${encodeURIComponent(item.id)}/download`}
                          className="hud-wrap-anywhere inline-flex min-h-9 items-center gap-1.5 rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
                        >
                          <span className="rounded-[2px] border border-[var(--color-accent)] px-1 py-0.5 text-[9px] text-[var(--color-accent)]">
                            FILE
                          </span>
                          <span>{item.file_name}</span>
                          <span className="text-[10px] font-normal text-[var(--color-muted)]">
                            ({formatFileSize(item.file_size_bytes)})
                          </span>
                        </a>
                      ) : item.external_url ? (
                        <a
                          key={item.id}
                          href={item.external_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hud-wrap-anywhere inline-flex min-h-9 items-center gap-1.5 rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--color-accent)] hover:border-[var(--color-accent)]"
                        >
                          <span className="rounded-[2px] border border-[var(--color-border)] px-1 py-0.5 text-[9px] text-[var(--color-muted)]">
                            LINK
                          </span>
                          <span>{item.file_name} →</span>
                        </a>
                      ) : (
                        <span
                          key={item.id}
                          className="inline-flex min-h-9 items-center rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--color-text)]"
                        >
                          {item.file_name}
                        </span>
                      )
                    )}
                  </div>
                ) : null}

                {session.review_note ? (
                  <p className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[13px] text-[var(--color-muted)]">
                    <span className="font-mono text-[11px] font-semibold uppercase text-[var(--color-accent)]">
                      {copy.reviewNoteLabel}:{" "}
                    </span>
                    {session.review_note}
                  </p>
                ) : null}
              </article>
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
