"use client";

import { useActionState, useState, useTransition } from "react";
import {
  createDepartmentAction,
  deleteDepartmentAction,
  toggleDepartmentActiveAction,
  updateDepartmentAction,
  type AdminDepartmentActionState,
} from "@/app/actions/admin-departments";
import { adminContent } from "@/content/admin";
import type { WorkDepartmentRow } from "@/lib/admin-types";

interface AdminDepartmentsManagerProps {
  serviceConfigured: boolean;
  tableReady: boolean;
  tableCode: string | null;
  departments: WorkDepartmentRow[];
}

const INITIAL_STATE: AdminDepartmentActionState = {
  ok: false,
  error: null,
};

function toSlugPreview(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function DepartmentEditorForm({
  mode,
  initialDepartment,
  onDone,
}: {
  mode: "create" | "edit";
  initialDepartment?: WorkDepartmentRow;
  onDone: () => void;
}) {
  const actionFn =
    mode === "create" ? createDepartmentAction : updateDepartmentAction;
  const [state, formAction, isPending] = useActionState(
    actionFn,
    INITIAL_STATE
  );

  const [name, setName] = useState(initialDepartment?.name ?? "");
  const [slug, setSlug] = useState(initialDepartment?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(mode === "edit");

  const copy = adminContent.adminControl.departmentsManager;
  const fieldErrors = state.ok ? undefined : state.fieldErrors;

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-5"
    >
      {mode === "edit" && initialDepartment ? (
        <input
          type="hidden"
          name="originalSlug"
          value={initialDepartment.slug}
        />
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="min-w-0 space-y-1">
          <label
            htmlFor={`dept-${mode}-name`}
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.fields.name}
          </label>
          <input
            id={`dept-${mode}-name`}
            name="name"
            type="text"
            required
            maxLength={80}
            value={name}
            onChange={(e) => {
              const nextName = e.target.value;
              setName(nextName);
              if (mode === "create" && !slugEdited) {
                setSlug(toSlugPreview(nextName));
              }
            }}
            className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
          />
          {fieldErrors?.name ? (
            <p className="text-[12px] text-[var(--color-accent)]">
              {fieldErrors.name}
            </p>
          ) : null}
        </div>

        <div className="min-w-0 space-y-1">
          <label
            htmlFor={`dept-${mode}-slug`}
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.fields.slug}
          </label>
          <input
            id={`dept-${mode}-slug`}
            name="slug"
            type="text"
            required
            readOnly={mode === "edit"}
            maxLength={60}
            value={slug}
            onChange={(e) => {
              setSlugEdited(true);
              setSlug(e.target.value.toLowerCase());
            }}
            className={
              mode === "edit"
                ? "min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-[13px] text-[var(--color-muted)]"
                : "min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[13px] text-[var(--color-text)]"
            }
          />
          {fieldErrors?.slug ? (
            <p className="text-[12px] text-[var(--color-accent)]">
              {fieldErrors.slug}
            </p>
          ) : null}
        </div>

        <div className="min-w-0 space-y-1">
          <label
            htmlFor={`dept-${mode}-sort`}
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.fields.sortOrder}
          </label>
          <input
            id={`dept-${mode}-sort`}
            name="sortOrder"
            type="number"
            min={0}
            max={9999}
            defaultValue={initialDepartment?.sort_order ?? 100}
            className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[13px] text-[var(--color-text)]"
          />
          {fieldErrors?.sortOrder ? (
            <p className="text-[12px] text-[var(--color-accent)]">
              {fieldErrors.sortOrder}
            </p>
          ) : null}
        </div>
      </div>

      <div className="min-w-0 space-y-1">
        <label
          htmlFor={`dept-${mode}-description`}
          className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
        >
          {copy.fields.description}
        </label>
        <input
          id={`dept-${mode}-description`}
          name="description"
          type="text"
          maxLength={240}
          defaultValue={initialDepartment?.description ?? ""}
          className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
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
          {state.data.message}
        </p>
      ) : state.error ? (
        <p role="alert" className="font-mono text-[12px] text-[var(--color-accent)]">
          {state.error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="hud-btn-press inline-flex min-h-11 disabled:opacity-60"
        >
          <span className="hud-btn-clip inline-flex min-h-11 items-center bg-[var(--color-accent)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
            {isPending
              ? copy.savingLabel
              : mode === "create"
                ? copy.createSubmitLabel
                : copy.updateSubmitLabel}
          </span>
        </button>

        <button
          type="button"
          onClick={onDone}
          className="min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 font-mono text-[12px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)]"
        >
          {copy.cancelEditLabel}
        </button>
      </div>
    </form>
  );
}

export function AdminDepartmentsManager({
  serviceConfigured,
  tableReady,
  tableCode,
  departments,
}: AdminDepartmentsManagerProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(
    null
  );
  const [rowFeedback, setRowFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [isMutating, startTransition] = useTransition();

  if (!serviceConfigured) {
    return null;
  }

  const copy = adminContent.adminControl.departmentsManager;
  const editingDepartment = departments.find((d) => d.slug === editingSlug);

  function handleToggleActive(slug: string, currentActive: boolean) {
    setRowFeedback(null);
    startTransition(async () => {
      const res = await toggleDepartmentActiveAction(slug, !currentActive);
      if (res.ok) {
        setRowFeedback({ ok: true, message: res.data.message });
      } else {
        setRowFeedback({ ok: false, message: res.error ?? "Action failed." });
      }
    });
  }

  function handleDelete(slug: string) {
    setRowFeedback(null);
    startTransition(async () => {
      const res = await deleteDepartmentAction(slug);
      setConfirmDeleteSlug(null);
      if (res.ok) {
        if (editingSlug === slug) {
          setEditingSlug(null);
        }
        setRowFeedback({ ok: true, message: res.data.message });
      } else {
        setRowFeedback({ ok: false, message: res.error ?? "Delete failed." });
      }
    });
  }

  return (
    <section className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[24px] font-bold uppercase tracking-wide text-[var(--color-text)] sm:text-[28px]">
          {copy.heading}
        </h2>
        {tableReady ? (
          <button
            type="button"
            onClick={() => {
              setEditingSlug(null);
              setShowCreateForm((prev) => !prev);
            }}
            className="hud-btn-press inline-flex min-h-11"
          >
            <span className="hud-btn-clip inline-flex min-h-11 items-center bg-[var(--color-accent)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
              {showCreateForm ? copy.closeFormLabel : copy.addToggleLabel}
            </span>
          </button>
        ) : null}
      </div>

      {!tableReady ? (
        <aside
          role="status"
          className="rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-4 py-3 font-mono text-[12px] font-semibold text-[var(--color-accent)]"
        >
          {tableCode && tableCode !== "PGRST205"
            ? `${copy.notInitializedBanner} (${tableCode})`
            : copy.notInitializedBanner}
        </aside>
      ) : null}

      {rowFeedback ? (
        <p
          role={rowFeedback.ok ? "status" : "alert"}
          className={
            rowFeedback.ok
              ? "font-mono text-[12px] font-semibold text-[var(--color-text)]"
              : "font-mono text-[12px] text-[var(--color-accent)]"
          }
        >
          {rowFeedback.message}
        </p>
      ) : null}

      {showCreateForm ? (
        <DepartmentEditorForm
          key="create-dept-form"
          mode="create"
          onDone={() => setShowCreateForm(false)}
        />
      ) : null}

      {editingDepartment ? (
        <DepartmentEditorForm
          key={`edit-${editingDepartment.slug}`}
          mode="edit"
          initialDepartment={editingDepartment}
          onDone={() => setEditingSlug(null)}
        />
      ) : null}

      {tableReady && departments.length > 0 ? (
        <div className="space-y-3">
          {departments.map((dept) => {
            const hasTasks = dept.taskCount > 0;
            const isConfirmingDelete = confirmDeleteSlug === dept.slug;

            return (
              <div
                key={dept.slug}
                className="flex flex-col justify-between gap-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="hud-wrap-anywhere text-[15px] font-semibold text-[var(--color-text)]">
                      {dept.name}
                    </span>
                    <span
                      className={
                        dept.is_active
                          ? "rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--color-accent)]"
                          : "rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-muted)]"
                      }
                    >
                      {dept.is_active ? copy.activeBadge : copy.archivedBadge}
                    </span>
                  </div>
                  <p className="hud-wrap-anywhere font-mono text-[12px] text-[var(--color-muted)]">
                    /{dept.slug} · {dept.taskCount} {copy.tasksSuffix}
                    {dept.description ? ` · ${dept.description}` : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => {
                      setShowCreateForm(false);
                      setConfirmDeleteSlug(null);
                      setEditingSlug((prev) =>
                        prev === dept.slug ? null : dept.slug
                      );
                    }}
                    className="min-h-10 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-[12px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)] disabled:opacity-45"
                  >
                    {copy.editLabel}
                  </button>

                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => handleToggleActive(dept.slug, dept.is_active)}
                    className="min-h-10 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-[12px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)] disabled:opacity-45"
                  >
                    {dept.is_active ? copy.archiveLabel : copy.restoreLabel}
                  </button>

                  {isConfirmingDelete ? (
                    <>
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => handleDelete(dept.slug)}
                        className="min-h-10 rounded-[6px] bg-[var(--color-accent)] px-3 py-1.5 font-mono text-[12px] font-semibold uppercase text-[var(--color-accent-text)] disabled:opacity-60"
                      >
                        {copy.confirmDeleteLabel}
                      </button>
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => setConfirmDeleteSlug(null)}
                        className="min-h-10 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-[12px] text-[var(--color-muted)]"
                      >
                        {copy.cancelDeleteLabel}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={isMutating || hasTasks}
                      title={hasTasks ? copy.deleteBlockedHint : undefined}
                      onClick={() => setConfirmDeleteSlug(dept.slug)}
                      className="min-h-10 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-[12px] font-semibold text-[var(--color-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      {copy.deleteLabel}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : tableReady ? (
        <p className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-[14px] text-[var(--color-muted)]">
          {copy.noDepartments}
        </p>
      ) : null}
    </section>
  );
}
