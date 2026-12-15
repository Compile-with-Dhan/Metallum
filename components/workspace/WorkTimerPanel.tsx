"use client";

import {
  useActionState,
  useCallback,
  useEffect,
  useState,
  useTransition,
} from "react";
import {
  pauseWorkSessionAction,
  resumeWorkSessionAction,
  startWorkSessionAction,
  type WorkspaceTimerActionResult,
} from "@/app/actions/workspace-timer";
import { workspaceContent } from "@/content/workspace";
import {
  computeLiveBreakSeconds,
  computeLiveWorkSeconds,
  formatDurationHms,
  formatDurationMmSs,
} from "@/lib/workspace-format";
import type {
  SelectedTaskPreset,
  WorkspaceDepartmentOption,
  WorkspaceEventOption,
  WorkspaceSessionRecord,
  WorkspaceTaskBrief,
} from "@/lib/workspace-types";
import { StopSessionModal } from "./StopSessionModal";

interface WorkTimerPanelProps {
  tablesReady: boolean;
  serverNowIso: string;
  departments: WorkspaceDepartmentOption[];
  events: WorkspaceEventOption[];
  assignedTasks: WorkspaceTaskBrief[];
  openSession: WorkspaceSessionRecord | null;
  presetTask?: SelectedTaskPreset | null;
}

const INITIAL_START_STATE: WorkspaceTimerActionResult = {
  ok: false,
  error: "",
};

const STALE_SECONDS = 8 * 60 * 60;

export function WorkTimerPanel({
  tablesReady,
  serverNowIso,
  departments,
  events,
  assignedTasks,
  openSession,
  presetTask = null,
}: WorkTimerPanelProps) {
  const [startState, startFormAction, isStartPending] = useActionState(
    startWorkSessionAction,
    INITIAL_START_STATE
  );
  const [isMutating, startTransition] = useTransition();
  const [actionError, setActionError] = useState<string | null>(null);
  const [stopModalOpen, setStopModalOpen] = useState(false);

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

  const copy = workspaceContent.timer;
  const deptNameBySlug = new Map(departments.map((d) => [d.slug, d.name]));
  const eventTitleBySlug = new Map(events.map((e) => [e.slug, e.title]));

  const workSeconds = openSession
    ? computeLiveWorkSeconds(openSession, nowMs)
    : 0;
  const breakSeconds = openSession
    ? computeLiveBreakSeconds(openSession, nowMs)
    : 0;

  const sessionAgeSec = openSession
    ? Math.max(0, Math.floor((nowMs - Date.parse(openSession.started_at)) / 1000))
    : 0;
  const isStale = Boolean(openSession && sessionAgeSec >= STALE_SECONDS);

  const statusText = !openSession
    ? copy.statusIdle
    : isStale
      ? copy.statusStale
      : openSession.status === "on_break"
        ? copy.statusOnBreak
        : copy.statusWorking;

  function handlePause() {
    if (!openSession) return;
    setActionError(null);
    startTransition(async () => {
      const res = await pauseWorkSessionAction(openSession.id);
      if (!res.ok) {
        setActionError(res.error);
      }
    });
  }

  function handleResume() {
    if (!openSession) return;
    setActionError(null);
    startTransition(async () => {
      const res = await resumeWorkSessionAction(openSession.id);
      if (!res.ok) {
        setActionError(res.error);
      }
    });
  }

  const handleCloseStopModal = useCallback(() => {
    setStopModalOpen(false);
  }, []);

  const startErrors = startState.ok ? undefined : startState.fieldErrors;

  const attachedFileCount = openSession
    ? openSession.submissions.filter((sub) => sub.kind === "file").length
    : 0;

  return (
    <section className="space-y-5 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[inset_0_1px_0_var(--color-specular)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[24px] font-bold uppercase tracking-wide text-[var(--color-text)] sm:text-[28px]">
          {copy.heading}
        </h2>
        <span
          className={
            openSession?.status === "active" && !isStale
              ? "rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-2.5 py-1 font-mono text-[11px] font-semibold uppercase text-[var(--color-accent)]"
              : isStale
                ? "rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-accent)] px-2.5 py-1 font-mono text-[11px] font-semibold uppercase text-[var(--color-accent-text)]"
                : "rounded-[4px] border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1 font-mono text-[11px] font-semibold uppercase text-[var(--color-muted)]"
          }
        >
          {statusText}
        </span>
      </div>

      <div className="grid gap-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
        <div className="space-y-1">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-muted)]">
            {copy.workClockLabel}
          </p>
          <p className="font-mono text-[clamp(2rem,8vw,3.25rem)] font-semibold leading-none tabular-nums text-[var(--color-text)]">
            {formatDurationHms(workSeconds)}
          </p>
        </div>

        <div className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-muted)]">
            {copy.breakClockLabel}
          </p>
          <p className="mt-1 font-mono text-[20px] font-semibold tabular-nums text-[var(--color-text)]">
            {breakSeconds >= 3600
              ? formatDurationHms(breakSeconds)
              : formatDurationMmSs(breakSeconds)}
          </p>
        </div>
      </div>

      {openSession ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {openSession.department_slug ? (
              <span className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1 font-mono text-[12px] text-[var(--color-text)]">
                {deptNameBySlug.get(openSession.department_slug) ??
                  openSession.department_slug}
              </span>
            ) : null}
            {openSession.event_slug ? (
              <span className="rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-2.5 py-1 font-mono text-[12px] text-[var(--color-accent)]">
                {eventTitleBySlug.get(openSession.event_slug) ??
                  openSession.event_slug}
              </span>
            ) : null}
            {attachedFileCount > 0 ? (
              <span className="rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-2.5 py-1 font-mono text-[12px] font-semibold text-[var(--color-accent)]">
                {attachedFileCount} PROOF{" "}
                {attachedFileCount === 1 ? "FILE" : "FILES"} ATTACHED
              </span>
            ) : null}
          </div>

          {actionError ? (
            <p role="alert" className="font-mono text-[12px] text-[var(--color-accent)]">
              {actionError}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            {openSession.status === "active" ? (
              <button
                type="button"
                disabled={isMutating}
                onClick={handlePause}
                className="min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-text)] hover:border-[var(--color-accent)] disabled:opacity-60"
              >
                {isMutating ? copy.pausingLabel : copy.breakButtonLabel}
              </button>
            ) : (
              <button
                type="button"
                disabled={isMutating}
                onClick={handleResume}
                className="hud-btn-press inline-flex min-h-11 disabled:opacity-60"
              >
                <span className="hud-btn-clip inline-flex min-h-11 items-center bg-[var(--color-accent)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
                  {isMutating ? copy.resumingLabel : copy.resumeButtonLabel}
                </span>
              </button>
            )}

            <button
              type="button"
              disabled={isMutating}
              onClick={() => setStopModalOpen(true)}
              className="hud-btn-press inline-flex min-h-11 disabled:opacity-60"
            >
              <span className="hud-btn-clip inline-flex min-h-11 items-center border border-[var(--color-accent)] bg-[var(--color-bg)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[var(--color-accent-text)]">
                {copy.stopButtonLabel}
              </span>
            </button>
          </div>

          <StopSessionModal
            open={stopModalOpen}
            session={openSession}
            workSeconds={workSeconds}
            breakSeconds={breakSeconds}
            onClose={handleCloseStopModal}
            onSubmitted={handleCloseStopModal}
          />
        </div>
      ) : (
        <form
          key={
            presetTask
              ? `preset-${presetTask.taskId}-${presetTask.departmentSlug ?? ""}-${presetTask.eventSlug ?? ""}`
              : "default-start"
          }
          action={startFormAction}
          className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="min-w-0 space-y-1">
              <label
                htmlFor="start-department"
                className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
              >
                {copy.departmentLabel}
              </label>
              <select
                id="start-department"
                name="departmentSlug"
                defaultValue={
                  presetTask
                    ? (presetTask.departmentSlug ?? "")
                    : (departments[0]?.slug ?? "")
                }
                disabled={!tablesReady}
                className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)] disabled:opacity-50"
              >
                <option value="">{copy.departmentNoneOption}</option>
                {departments.map((dept) => (
                  <option key={dept.slug} value={dept.slug}>
                    {dept.name}
                  </option>
                ))}
              </select>
              {startErrors?.departmentSlug ? (
                <p className="text-[12px] text-[var(--color-accent)]">
                  {startErrors.departmentSlug}
                </p>
              ) : null}
            </div>

            <div className="min-w-0 space-y-1">
              <label
                htmlFor="start-event"
                className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
              >
                {copy.eventLabel}
              </label>
              <select
                id="start-event"
                name="eventSlug"
                defaultValue={presetTask?.eventSlug ?? ""}
                disabled={!tablesReady}
                className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)] disabled:opacity-50"
              >
                <option value="">{copy.eventNoneOption}</option>
                {events.map((ev) => (
                  <option key={ev.slug} value={ev.slug}>
                    {ev.quest_code} · {ev.title}
                  </option>
                ))}
              </select>
              {startErrors?.eventSlug ? (
                <p className="text-[12px] text-[var(--color-accent)]">
                  {startErrors.eventSlug}
                </p>
              ) : null}
            </div>

            <div className="min-w-0 space-y-1">
              <label
                htmlFor="start-task"
                className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
              >
                {copy.taskLabel}
              </label>
              <select
                id="start-task"
                name="taskId"
                defaultValue={presetTask?.taskId ?? ""}
                disabled={!tablesReady}
                className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)] disabled:opacity-50"
              >
                <option value="">{copy.taskNoneOption}</option>
                {assignedTasks.map((task) => (
                  <option key={task.id} value={task.id}>
                    {task.title}
                  </option>
                ))}
              </select>
              {startErrors?.taskId ? (
                <p className="text-[12px] text-[var(--color-accent)]">
                  {startErrors.taskId}
                </p>
              ) : null}
            </div>
          </div>

          {!startState.ok && startState.error ? (
            <p role="alert" className="font-mono text-[12px] text-[var(--color-accent)]">
              {startState.error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={!tablesReady || isStartPending}
            className="hud-btn-press inline-flex min-h-11 disabled:opacity-60"
          >
            <span className="hud-btn-clip inline-flex min-h-11 items-center bg-[var(--color-accent)] px-5 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
              {isStartPending ? copy.startingLabel : copy.startButtonLabel}
            </span>
          </button>
        </form>
      )}
    </section>
  );
}
