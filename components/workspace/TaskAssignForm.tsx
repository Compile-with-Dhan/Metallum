"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  createWorkTaskAction,
  type WorkspaceTaskActionResult,
} from "@/app/actions/workspace-tasks";
import { workspaceContent } from "@/content/workspace";
import type { TeamRole } from "@/lib/admin-types";
import type {
  AssignableMemberOption,
  WorkspaceDepartmentOption,
  WorkspaceEventOption,
} from "@/lib/workspace-types";

interface TaskAssignFormProps {
  role: TeamRole;
  allowedDepartmentSlugs: string[];
  allowedEventSlugs: string[];
  departments: WorkspaceDepartmentOption[];
  events: WorkspaceEventOption[];
  assignableMembers: AssignableMemberOption[];
}

const INITIAL_TASK_STATE: WorkspaceTaskActionResult = {
  ok: false,
  error: "",
};

export function TaskAssignForm({
  role,
  allowedDepartmentSlugs,
  allowedEventSlugs,
  departments,
  events,
  assignableMembers,
}: TaskAssignFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement | null>(null);
  const [state, formAction, isPending] = useActionState(
    createWorkTaskAction,
    INITIAL_TASK_STATE
  );
  const [memberSearch, setMemberSearch] = useState("");

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
      router.refresh();
    }
  }, [state, router]);

  const copy = workspaceContent.tasks;
  const roleLabels = workspaceContent.roleLabels;
  const presenceBadges = workspaceContent.presence.badges;

  const scopedDepartments = useMemo(() => {
    if (role === "senior_admin" || role === "admin") {
      return departments;
    }
    return departments.filter((dept) =>
      allowedDepartmentSlugs.includes(dept.slug)
    );
  }, [role, departments, allowedDepartmentSlugs]);

  const scopedEvents = useMemo(() => {
    if (role === "senior_admin" || role === "admin") {
      return events;
    }
    return events.filter((ev) => allowedEventSlugs.includes(ev.slug));
  }, [role, events, allowedEventSlugs]);

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return assignableMembers;
    return assignableMembers.filter((m) => {
      const nameHit = m.fullName?.toLowerCase().includes(q) ?? false;
      const emailHit = m.email.toLowerCase().includes(q);
      return nameHit || emailHit;
    });
  }, [assignableMembers, memberSearch]);

  const fieldErrors = state.ok ? undefined : state.fieldErrors;

  return (
    <section className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
      <div className="space-y-1">
        <h2 className="font-display text-[24px] font-bold uppercase tracking-wide text-[var(--color-text)] sm:text-[28px]">
          {copy.assignHeading}
        </h2>
        <p className="text-[13px] text-[var(--color-muted)]">
          {copy.assignSubtitle}
        </p>
      </div>

      <form
        ref={formRef}
        action={formAction}
        className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="min-w-0 space-y-1.5">
            <label
              htmlFor="task-assignee-search"
              className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
            >
              {copy.assigneeLabel}
            </label>
            <input
              id="task-assignee-search"
              type="search"
              value={memberSearch}
              onChange={(e) => setMemberSearch(e.target.value)}
              placeholder={copy.assigneeSearchPlaceholder}
              className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[13px] text-[var(--color-text)] placeholder:text-[var(--color-muted)]"
            />
          </div>

          <div className="min-w-0 space-y-1.5">
            <label
              htmlFor="task-assignee-select"
              className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
            >
              {copy.assigneePlaceholder}
            </label>
            <select
              id="task-assignee-select"
              name="assignedToEmail"
              required
              defaultValue=""
              className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)]"
            >
              <option value="">
                {filteredMembers.length > 0
                  ? copy.assigneePlaceholder
                  : copy.noAssignees}
              </option>
              {filteredMembers.map((member) => {
                const namePart = member.fullName
                  ? `${member.fullName} (${member.email})`
                  : member.email;
                const statusTag = presenceBadges[member.presenceState];
                return (
                  <option key={member.email} value={member.email}>
                    {namePart} · {roleLabels[member.role]} · [{statusTag}]
                  </option>
                );
              })}
            </select>
            {fieldErrors?.assignedToEmail ? (
              <p className="text-[12px] text-[var(--color-accent)]">
                {fieldErrors.assignedToEmail}
              </p>
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="min-w-0 space-y-1.5 lg:col-span-2">
            <label
              htmlFor="task-title-input"
              className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
            >
              {copy.titleLabel}
            </label>
            <input
              id="task-title-input"
              name="title"
              type="text"
              required
              minLength={3}
              maxLength={160}
              placeholder={copy.titlePlaceholder}
              className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)] placeholder:text-[var(--color-muted)]"
            />
            {fieldErrors?.title ? (
              <p className="text-[12px] text-[var(--color-accent)]">
                {fieldErrors.title}
              </p>
            ) : null}
          </div>

          <div className="min-w-0 space-y-1.5">
            <label
              htmlFor="task-priority-select"
              className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
            >
              {copy.priorityLabel}
            </label>
            <select
              id="task-priority-select"
              name="priority"
              defaultValue="normal"
              className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)]"
            >
              <option value="low">{copy.priorities.low}</option>
              <option value="normal">{copy.priorities.normal}</option>
              <option value="high">{copy.priorities.high}</option>
              <option value="urgent">{copy.priorities.urgent}</option>
            </select>
          </div>

          <div className="min-w-0 space-y-1.5">
            <label
              htmlFor="task-due-input"
              className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
            >
              {copy.dueAtLabel}
            </label>
            <input
              id="task-due-input"
              name="dueAt"
              type="datetime-local"
              className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)]"
            />
            {fieldErrors?.dueAt ? (
              <p className="text-[12px] text-[var(--color-accent)]">
                {fieldErrors.dueAt}
              </p>
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="min-w-0 space-y-1.5">
            <label
              htmlFor="task-department-select"
              className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
            >
              {copy.departmentLabel}
            </label>
            <select
              id="task-department-select"
              name="departmentSlug"
              defaultValue={scopedDepartments[0]?.slug ?? ""}
              className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)]"
            >
              <option value="">{copy.departmentNoneOption}</option>
              {scopedDepartments.map((dept) => (
                <option key={dept.slug} value={dept.slug}>
                  {dept.name}
                </option>
              ))}
            </select>
            {fieldErrors?.departmentSlug ? (
              <p className="text-[12px] text-[var(--color-accent)]">
                {fieldErrors.departmentSlug}
              </p>
            ) : null}
          </div>

          <div className="min-w-0 space-y-1.5">
            <label
              htmlFor="task-event-select"
              className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
            >
              {copy.eventLabel}
            </label>
            <select
              id="task-event-select"
              name="eventSlug"
              defaultValue=""
              className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)]"
            >
              <option value="">{copy.eventNoneOption}</option>
              {scopedEvents.map((ev) => (
                <option key={ev.slug} value={ev.slug}>
                  {ev.quest_code} · {ev.title}
                </option>
              ))}
            </select>
            {fieldErrors?.eventSlug ? (
              <p className="text-[12px] text-[var(--color-accent)]">
                {fieldErrors.eventSlug}
              </p>
            ) : null}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="task-description-input"
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.descriptionLabel}
          </label>
          <textarea
            id="task-description-input"
            name="description"
            maxLength={2000}
            rows={3}
            placeholder={copy.descriptionPlaceholder}
            className="w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)] placeholder:text-[var(--color-muted)]"
          />
          {fieldErrors?.description ? (
            <p className="text-[12px] text-[var(--color-accent)]">
              {fieldErrors.description}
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

        <button
          type="submit"
          disabled={isPending}
          className="hud-btn-press inline-flex min-h-11 disabled:opacity-60"
        >
          <span className="hud-btn-clip inline-flex min-h-11 items-center bg-[var(--color-accent)] px-5 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
            {isPending ? copy.creatingTaskLabel : copy.createTaskLabel}
          </span>
        </button>
      </form>
    </section>
  );
}
