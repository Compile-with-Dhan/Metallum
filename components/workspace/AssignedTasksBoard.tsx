"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  deleteWorkTaskAction,
  updateWorkTaskStatusAction,
} from "@/app/actions/workspace-tasks";
import { workspaceContent } from "@/content/workspace";
import type { TeamRole } from "@/lib/admin-types";
import type {
  SelectedTaskPreset,
  TaskPriority,
  TaskStatus,
  WorkspaceDepartmentOption,
  WorkspaceEventOption,
  WorkspaceTaskRecord,
} from "@/lib/workspace-types";

interface AssignedTasksBoardProps {
  role: TeamRole;
  currentEmail: string;
  hasOpenSession: boolean;
  departments: WorkspaceDepartmentOption[];
  events: WorkspaceEventOption[];
  myTasks: WorkspaceTaskRecord[];
  manageableTasks: WorkspaceTaskRecord[];
  onLoadInTimer: (preset: SelectedTaskPreset) => void;
}

type MyTaskFilter = "active" | "approved" | "all";

function formatDueDate(iso: string | null): string {
  if (!iso) return "";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toISOString().replace("T", " ").slice(0, 16);
}

function priorityBadgeClass(priority: TaskPriority): string {
  if (priority === "urgent") {
    return "rounded-[4px] bg-[var(--color-accent)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--color-accent-text)]";
  }
  if (priority === "high") {
    return "rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--color-accent)]";
  }
  return "rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--color-muted)]";
}

function statusBadgeClass(status: TaskStatus): string {
  if (status === "approved") {
    return "rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--color-accent)]";
  }
  if (status === "changes_requested") {
    return "rounded-[4px] bg-[var(--color-accent)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--color-accent-text)]";
  }
  return "rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--color-text)]";
}

export function AssignedTasksBoard({
  role,
  currentEmail,
  hasOpenSession,
  departments,
  events,
  myTasks,
  manageableTasks,
  onLoadInTimer,
}: AssignedTasksBoardProps) {
  const router = useRouter();
  const [myFilter, setMyFilter] = useState<MyTaskFilter>("active");
  const [teamSearch, setTeamSearch] = useState("");
  const [teamDeptFilter, setTeamDeptFilter] = useState("all");
  const [teamEventFilter, setTeamEventFilter] = useState("all");
  const [teamStatusFilter, setTeamStatusFilter] = useState("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [isMutating, startTransition] = useTransition();

  const copy = workspaceContent.tasks;
  const isCoordinator = role !== "team_member";
  const deptNameBySlug = useMemo(
    () => new Map(departments.map((d) => [d.slug, d.name])),
    [departments]
  );
  const eventTitleBySlug = useMemo(
    () => new Map(events.map((e) => [e.slug, e.title])),
    [events]
  );

  const visibleMyTasks = useMemo(() => {
    if (myFilter === "approved") {
      return myTasks.filter((t) => t.status === "approved");
    }
    if (myFilter === "active") {
      return myTasks.filter((t) => t.status !== "approved");
    }
    return myTasks;
  }, [myTasks, myFilter]);

  const visibleTeamTasks = useMemo(() => {
    const q = teamSearch.trim().toLowerCase();
    return manageableTasks.filter((t) => {
      if (teamDeptFilter !== "all" && t.department_slug !== teamDeptFilter) {
        return false;
      }
      if (teamEventFilter !== "all" && t.event_slug !== teamEventFilter) {
        return false;
      }
      if (teamStatusFilter !== "all" && t.status !== teamStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.assigned_to_email.toLowerCase().includes(q) ||
        (t.assigned_to_name?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [
    manageableTasks,
    teamSearch,
    teamDeptFilter,
    teamEventFilter,
    teamStatusFilter,
  ]);

  function handleStatusChange(
    taskId: string,
    nextStatus: "todo" | "in_progress" | "approved" | "changes_requested"
  ) {
    setActionFeedback(null);
    startTransition(async () => {
      const res = await updateWorkTaskStatusAction(taskId, nextStatus);
      if (res.ok) {
        setActionFeedback({ ok: true, message: res.message });
        router.refresh();
      } else {
        setActionFeedback({ ok: false, message: res.error });
      }
    });
  }

  function handleDeleteTask(taskId: string) {
    setActionFeedback(null);
    startTransition(async () => {
      const res = await deleteWorkTaskAction(taskId);
      setConfirmDeleteId(null);
      if (res.ok) {
        setActionFeedback({ ok: true, message: res.message });
        router.refresh();
      } else {
        setActionFeedback({ ok: false, message: res.error });
      }
    });
  }

  const myCounts = {
    active: myTasks.filter((t) => t.status !== "approved").length,
    approved: myTasks.filter((t) => t.status === "approved").length,
    all: myTasks.length,
  };

  return (
    <div className="space-y-6">
      <section className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-[24px] font-bold uppercase tracking-wide text-[var(--color-text)] sm:text-[28px]">
            {copy.myTasksHeading}
          </h2>
          <div className="flex flex-wrap gap-2">
            {(["active", "approved", "all"] as const).map((filterId) => {
              const selected = myFilter === filterId;
              return (
                <button
                  key={filterId}
                  type="button"
                  onClick={() => setMyFilter(filterId)}
                  className={
                    selected
                      ? "min-h-10 rounded-[4px] bg-[var(--color-accent)] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase text-[var(--color-accent-text)]"
                      : "min-h-10 rounded-[4px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase text-[var(--color-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-text)]"
                  }
                >
                  {copy.filters[filterId]} ({myCounts[filterId]})
                </button>
              );
            })}
          </div>
        </div>

        {visibleMyTasks.length > 0 ? (
          <div className="space-y-3">
            {visibleMyTasks.map((task) => {
              const canLoad = task.status !== "approved" && !hasOpenSession;
              return (
                <article
                  key={task.id}
                  className="flex flex-col justify-between gap-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={priorityBadgeClass(task.priority)}>
                        {copy.priorities[task.priority]}
                      </span>
                      <span className={statusBadgeClass(task.status)}>
                        {copy.statuses[task.status]}
                      </span>
                      {task.department_slug ? (
                        <span className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--color-text)]">
                          {deptNameBySlug.get(task.department_slug) ??
                            task.department_slug}
                        </span>
                      ) : null}
                      {task.event_slug ? (
                        <span className="rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--color-accent)]">
                          {eventTitleBySlug.get(task.event_slug) ??
                            task.event_slug}
                        </span>
                      ) : null}
                    </div>

                    <h3 className="hud-wrap-anywhere text-[16px] font-semibold text-[var(--color-text)]">
                      {task.title}
                    </h3>

                    {task.description ? (
                      <p className="text-[13px] text-[var(--color-muted)]">
                        {task.description}
                      </p>
                    ) : null}

                    <p className="hud-wrap-anywhere font-mono text-[11px] text-[var(--color-muted)]">
                      {copy.assignedByPrefix}: {task.assigned_by_email}
                      {task.due_at
                        ? ` · ${copy.duePrefix}: ${formatDueDate(task.due_at)}`
                        : ""}
                    </p>
                  </div>

                  {task.status !== "approved" ? (
                    <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
                      <button
                        type="button"
                        disabled={!canLoad}
                        onClick={() =>
                          onLoadInTimer({
                            taskId: task.id,
                            departmentSlug: task.department_slug,
                            eventSlug: task.event_slug,
                          })
                        }
                        className="hud-btn-press inline-flex min-h-11 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <span className="hud-btn-clip inline-flex min-h-11 items-center bg-[var(--color-accent)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
                          {copy.loadInTimerLabel}
                        </span>
                      </button>
                      {hasOpenSession ? (
                        <span className="font-mono text-[10px] text-[var(--color-muted)]">
                          {copy.activeSessionLockNote}
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        ) : (
          <p className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-[14px] text-[var(--color-muted)]">
            {copy.noMyTasks}
          </p>
        )}
      </section>

      {isCoordinator ? (
        <section className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
          <h2 className="font-display text-[24px] font-bold uppercase tracking-wide text-[var(--color-text)] sm:text-[28px]">
            {copy.teamTasksHeading}
          </h2>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="search"
              aria-label={copy.searchTeamPlaceholder}
              value={teamSearch}
              onChange={(e) => setTeamSearch(e.target.value)}
              placeholder={copy.searchTeamPlaceholder}
              className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[13px] text-[var(--color-text)] placeholder:text-[var(--color-muted)]"
            />
            <select
              aria-label={copy.departmentLabel}
              value={teamDeptFilter}
              onChange={(e) => setTeamDeptFilter(e.target.value)}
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
              aria-label={copy.eventLabel}
              value={teamEventFilter}
              onChange={(e) => setTeamEventFilter(e.target.value)}
              className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)]"
            >
              <option value="all">{copy.allEventsOption}</option>
              {events.map((ev) => (
                <option key={ev.slug} value={ev.slug}>
                  {ev.title}
                </option>
              ))}
            </select>
            <select
              aria-label={copy.updateStatusLabel}
              value={teamStatusFilter}
              onChange={(e) => setTeamStatusFilter(e.target.value)}
              className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)]"
            >
              <option value="all">{copy.allStatusOption}</option>
              <option value="todo">{copy.statuses.todo}</option>
              <option value="in_progress">{copy.statuses.in_progress}</option>
              <option value="submitted">{copy.statuses.submitted}</option>
              <option value="changes_requested">
                {copy.statuses.changes_requested}
              </option>
              <option value="approved">{copy.statuses.approved}</option>
            </select>
          </div>

          {actionFeedback ? (
            <p
              role={actionFeedback.ok ? "status" : "alert"}
              className={
                actionFeedback.ok
                  ? "font-mono text-[12px] font-semibold text-[var(--color-text)]"
                  : "font-mono text-[12px] text-[var(--color-accent)]"
              }
            >
              {actionFeedback.message}
            </p>
          ) : null}

          {visibleTeamTasks.length > 0 ? (
            <div className="space-y-3">
              {visibleTeamTasks.map((task) => {
                const canDelete =
                  role === "senior_admin" ||
                  role === "admin" ||
                  (role === "team_head" &&
                    task.assigned_by_email === currentEmail);
                const isConfirming = confirmDeleteId === task.id;
                const statusSelectValue =
                  task.status === "submitted" ? "in_progress" : task.status;

                return (
                  <article
                    key={task.id}
                    className="flex flex-col justify-between gap-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 lg:flex-row lg:items-center"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={priorityBadgeClass(task.priority)}>
                          {copy.priorities[task.priority]}
                        </span>
                        <span className={statusBadgeClass(task.status)}>
                          {copy.statuses[task.status]}
                        </span>
                        {task.department_slug ? (
                          <span className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--color-text)]">
                            {deptNameBySlug.get(task.department_slug) ??
                              task.department_slug}
                          </span>
                        ) : null}
                        {task.event_slug ? (
                          <span className="rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--color-accent)]">
                            {eventTitleBySlug.get(task.event_slug) ??
                              task.event_slug}
                          </span>
                        ) : null}
                      </div>

                      <h3 className="hud-wrap-anywhere text-[15px] font-semibold text-[var(--color-text)]">
                        {task.title}
                      </h3>

                      <p className="hud-wrap-anywhere font-mono text-[11px] text-[var(--color-muted)]">
                        {copy.assignedToPrefix}:{" "}
                        <span className="text-[var(--color-text)]">
                          {task.assigned_to_name
                            ? `${task.assigned_to_name} (${task.assigned_to_email})`
                            : task.assigned_to_email}
                        </span>
                        {task.due_at
                          ? ` · ${copy.duePrefix}: ${formatDueDate(task.due_at)}`
                          : ""}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Change status for ${task.title}`}
                        disabled={isMutating}
                        value={statusSelectValue}
                        onChange={(e) =>
                          handleStatusChange(
                            task.id,
                            e.target.value as
                              | "todo"
                              | "in_progress"
                              | "approved"
                              | "changes_requested"
                          )
                        }
                        className="min-h-10 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--color-text)] disabled:opacity-50"
                      >
                        <option value="todo">{copy.statuses.todo}</option>
                        <option value="in_progress">
                          {copy.statuses.in_progress}
                        </option>
                        <option value="changes_requested">
                          {copy.statuses.changes_requested}
                        </option>
                        <option value="approved">{copy.statuses.approved}</option>
                      </select>

                      {canDelete ? (
                        isConfirming ? (
                          <>
                            <button
                              type="button"
                              disabled={isMutating}
                              onClick={() => handleDeleteTask(task.id)}
                              className="min-h-10 rounded-[6px] bg-[var(--color-accent)] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase text-[var(--color-accent-text)] disabled:opacity-60"
                            >
                              {isMutating
                                ? copy.deletingLabel
                                : copy.confirmDeleteLabel}
                            </button>
                            <button
                              type="button"
                              disabled={isMutating}
                              onClick={() => setConfirmDeleteId(null)}
                              className="min-h-10 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-[11px] text-[var(--color-muted)]"
                            >
                              {copy.cancelDeleteLabel}
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={isMutating}
                            onClick={() => setConfirmDeleteId(task.id)}
                            className="min-h-10 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-[11px] font-semibold text-[var(--color-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] disabled:opacity-50"
                          >
                            {copy.deleteLabel}
                          </button>
                        )
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-[14px] text-[var(--color-muted)]">
              {copy.noTeamTasks}
            </p>
          )}
        </section>
      ) : null}
    </div>
  );
}
