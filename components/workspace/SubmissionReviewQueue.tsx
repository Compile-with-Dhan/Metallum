"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  reviewWorkSessionAction,
  type WorkspaceReviewActionResult,
} from "@/app/actions/workspace-reviews";
import { workspaceContent } from "@/content/workspace";
import {
  formatDurationHms,
  formatDurationMmSs,
  formatFileSize,
} from "@/lib/workspace-format";
import type {
  ReviewQueueSessionRecord,
  WorkspaceDepartmentOption,
  WorkspaceEventOption,
} from "@/lib/workspace-types";

interface SubmissionReviewQueueProps {
  currentEmail: string;
  currentRole: "senior_admin" | "admin" | "team_head" | "team_member";
  items: ReviewQueueSessionRecord[];
  departments: WorkspaceDepartmentOption[];
  events: WorkspaceEventOption[];
}

type ReviewStatusFilter = "pending" | "changes_requested" | "approved" | "all";

const INITIAL_REVIEW_STATE: WorkspaceReviewActionResult = {
  ok: false,
  error: "",
};

function formatDate(iso: string | null): string {
  if (!iso) return "TBA";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toISOString().replace("T", " ").slice(0, 16);
}

function SubmissionReviewCard({
  item,
  currentEmail,
  currentRole,
  deptName,
  eventTitle,
}: {
  item: ReviewQueueSessionRecord;
  currentEmail: string;
  currentRole: "senior_admin" | "admin" | "team_head" | "team_member";
  deptName: string | null;
  eventTitle: string | null;
}) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    reviewWorkSessionAction,
    INITIAL_REVIEW_STATE
  );
  const copy = workspaceContent.reviews;
  const historyCopy = workspaceContent.history;
  const roleLabel = workspaceContent.roleLabels[item.member_role];

  useEffect(() => {
    if (state.ok) {
      router.refresh();
    }
  }, [state.ok, router]);

  const isSelfSession =
    currentRole === "team_head" && item.user_email === currentEmail;
  const fieldErrors = state.ok ? undefined : state.fieldErrors;

  return (
    <article className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="hud-wrap-anywhere text-[15px] font-semibold text-[var(--color-text)]">
              {item.member_name}
            </span>
            <span className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--color-muted)]">
              {roleLabel}
            </span>
            <span
              className={
                item.review_status === "approved"
                  ? "rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--color-accent)]"
                  : item.review_status === "changes_requested"
                    ? "rounded-[4px] bg-[var(--color-accent)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--color-accent-text)]"
                    : "rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--color-text)]"
              }
            >
              {historyCopy.reviewBadges[item.review_status]}
            </span>
            {item.status === "flagged_stale" ? (
              <span className="rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--color-accent)]">
                {copy.staleBadge}
              </span>
            ) : null}
          </div>

          <p className="hud-wrap-anywhere font-mono text-[12px] text-[var(--color-muted)]">
            {item.user_email} · {formatDate(item.ended_at ?? item.started_at)}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 font-mono text-[12px]">
          <span className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-[var(--color-text)]">
            {copy.workTimeLabel}:{" "}
            <strong className="tabular-nums">
              {formatDurationHms(item.accumulated_seconds)}
            </strong>
          </span>
          <span className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-[var(--color-muted)]">
            {copy.breakTimeLabel}:{" "}
            <span className="tabular-nums">
              {item.total_break_seconds >= 3600
                ? formatDurationHms(item.total_break_seconds)
                : formatDurationMmSs(item.total_break_seconds)}
            </span>
          </span>
        </div>
      </div>

      {(deptName || eventTitle || item.task_title) ? (
        <div className="flex flex-wrap gap-2">
          {deptName ? (
            <span className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-text)]">
              {deptName}
            </span>
          ) : null}
          {eventTitle ? (
            <span className="rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-accent)]">
              {eventTitle}
            </span>
          ) : null}
          {item.task_title ? (
            <span className="hud-wrap-anywhere rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-muted)]">
              {copy.linkedTaskPrefix}: {item.task_title}
            </span>
          ) : null}
        </div>
      ) : null}

      <p className="text-[14px] text-[var(--color-text)]">
        {item.work_summary ?? historyCopy.noSummaryLabel}
      </p>

      {item.submissions.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] uppercase text-[var(--color-muted)]">
            {copy.proofsLabel}:
          </span>
          {item.submissions.map((sub) =>
            sub.kind === "file" ? (
              <a
                key={sub.id}
                href={`/api/workspace/submissions/${encodeURIComponent(sub.id)}/download`}
                className="hud-wrap-anywhere inline-flex min-h-9 items-center gap-1.5 rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
              >
                <span className="rounded-[2px] border border-[var(--color-accent)] px-1 py-0.5 text-[9px] text-[var(--color-accent)]">
                  FILE
                </span>
                <span>{sub.file_name}</span>
                <span className="text-[10px] font-normal text-[var(--color-muted)]">
                  ({formatFileSize(sub.file_size_bytes)})
                </span>
              </a>
            ) : sub.external_url ? (
              <a
                key={sub.id}
                href={sub.external_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hud-wrap-anywhere inline-flex min-h-9 items-center gap-1.5 rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--color-accent)] hover:border-[var(--color-accent)]"
              >
                <span className="rounded-[2px] border border-[var(--color-border)] px-1 py-0.5 text-[9px] text-[var(--color-muted)]">
                  LINK
                </span>
                <span>{sub.file_name} →</span>
              </a>
            ) : null
          )}
        </div>
      ) : null}

      {item.reviewed_by ? (
        <p className="hud-wrap-anywhere font-mono text-[11px] text-[var(--color-muted)]">
          {copy.reviewedByPrefix}: {item.reviewed_by}
          {item.review_note ? ` — "${item.review_note}"` : ""}
        </p>
      ) : null}

      {!isSelfSession ? (
        <form
          action={formAction}
          className="space-y-3 border-t border-[var(--color-border)] pt-3"
        >
          <input type="hidden" name="sessionId" value={item.id} />

          <div className="space-y-1">
            <label
              htmlFor={`review-note-${item.id}`}
              className="block font-mono text-[11px] font-semibold text-[var(--color-text)]"
            >
              {copy.noteLabel}
            </label>
            <input
              id={`review-note-${item.id}`}
              name="reviewNote"
              type="text"
              maxLength={1000}
              defaultValue={item.review_note ?? ""}
              placeholder={copy.notePlaceholder}
              className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[13px] text-[var(--color-text)] placeholder:text-[var(--color-muted)]"
            />
            {fieldErrors?.reviewNote ? (
              <p className="text-[12px] text-[var(--color-accent)]">
                {fieldErrors.reviewNote}
              </p>
            ) : null}
          </div>

          {state.ok ? (
            <p
              role="status"
              className="font-mono text-[12px] font-semibold text-[var(--color-text)]"
            >
              {state.message}
            </p>
          ) : state.error ? (
            <p role="alert" className="font-mono text-[12px] text-[var(--color-accent)]">
              {state.error}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              name="decision"
              value="approved"
              disabled={isPending}
              className="hud-btn-press inline-flex min-h-11 disabled:opacity-60"
            >
              <span className="hud-btn-clip inline-flex min-h-11 items-center bg-[var(--color-accent)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
                {isPending ? copy.savingLabel : copy.approveLabel}
              </span>
            </button>

            <button
              type="submit"
              name="decision"
              value="changes_requested"
              disabled={isPending}
              className="min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-text)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] disabled:opacity-60"
            >
              {isPending ? copy.savingLabel : copy.requestChangesLabel}
            </button>
          </div>
        </form>
      ) : null}
    </article>
  );
}

export function SubmissionReviewQueue({
  currentEmail,
  currentRole,
  items,
  departments,
  events,
}: SubmissionReviewQueueProps) {
  const [statusFilter, setStatusFilter] = useState<ReviewStatusFilter>("pending");
  const [deptFilter, setDeptFilter] = useState("all");
  const [eventFilter, setEventFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const copy = workspaceContent.reviews;
  const deptNameBySlug = useMemo(
    () => new Map(departments.map((d) => [d.slug, d.name])),
    [departments]
  );
  const eventTitleBySlug = useMemo(
    () => new Map(events.map((e) => [e.slug, e.title])),
    [events]
  );

  const counts: Record<ReviewStatusFilter, number> = {
    pending: items.filter((i) => i.review_status === "pending").length,
    changes_requested: items.filter(
      (i) => i.review_status === "changes_requested"
    ).length,
    approved: items.filter((i) => i.review_status === "approved").length,
    all: items.length,
  };

  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.review_status !== statusFilter) {
        return false;
      }
      if (deptFilter !== "all" && item.department_slug !== deptFilter) {
        return false;
      }
      if (eventFilter !== "all" && item.event_slug !== eventFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.member_name.toLowerCase().includes(q) ||
        item.user_email.toLowerCase().includes(q) ||
        (item.work_summary?.toLowerCase().includes(q) ?? false) ||
        (item.task_title?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [items, statusFilter, deptFilter, eventFilter, searchQuery]);

  const filterButtons: Array<{ id: ReviewStatusFilter; label: string }> = [
    { id: "pending", label: copy.statusFilters.pending },
    { id: "changes_requested", label: copy.statusFilters.changes_requested },
    { id: "approved", label: copy.statusFilters.approved },
    { id: "all", label: copy.statusFilters.all },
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
          const isSelected = statusFilter === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => setStatusFilter(btn.id)}
              className={
                isSelected
                  ? "min-h-10 rounded-[4px] bg-[var(--color-accent)] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase text-[var(--color-accent-text)]"
                  : "min-h-10 rounded-[4px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase text-[var(--color-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-text)]"
              }
            >
              {btn.label} ({counts[btn.id]})
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <input
          type="search"
          aria-label={copy.searchPlaceholder}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={copy.searchPlaceholder}
          className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[13px] text-[var(--color-text)] placeholder:text-[var(--color-muted)]"
        />
        <select
          aria-label={copy.allDepartmentsOption}
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)]"
        >
          <option value="all">{copy.allDepartmentsOption}</option>
          {departments.map((d) => (
            <option key={d.slug} value={d.slug}>
              {d.name}
            </option>
          ))}
        </select>
        <select
          aria-label={copy.allEventsOption}
          value={eventFilter}
          onChange={(e) => setEventFilter(e.target.value)}
          className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)]"
        >
          <option value="all">{copy.allEventsOption}</option>
          {events.map((ev) => (
            <option key={ev.slug} value={ev.slug}>
              {ev.title}
            </option>
          ))}
        </select>
      </div>

      {visibleItems.length > 0 ? (
        <div className="space-y-4">
          {visibleItems.map((item) => (
            <SubmissionReviewCard
              key={item.id}
              item={item}
              currentEmail={currentEmail}
              currentRole={currentRole}
              deptName={
                item.department_slug
                  ? (deptNameBySlug.get(item.department_slug) ??
                    item.department_slug)
                  : null
              }
              eventTitle={
                item.event_slug
                  ? (eventTitleBySlug.get(item.event_slug) ?? item.event_slug)
                  : null
              }
            />
          ))}
        </div>
      ) : (
        <p className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-[14px] text-[var(--color-muted)]">
          {copy.emptyState}
        </p>
      )}
    </section>
  );
}
