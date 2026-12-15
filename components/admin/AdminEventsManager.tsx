"use client";

import { useActionState, useState, useTransition } from "react";
import {
  createAdminEventAction,
  deleteAdminEventAction,
  toggleAdminEventActiveAction,
  updateAdminEventAction,
  type AdminEventActionState,
} from "@/app/actions/admin-events";
import { adminContent } from "@/content/admin";
import type { AdminManagedEventRow } from "@/lib/admin-types";

interface AdminEventsManagerProps {
  serviceConfigured: boolean;
  tableReady: boolean;
  tableCode: string | null;
  events: AdminManagedEventRow[];
}

const INITIAL_EVENT_STATE: AdminEventActionState = {
  ok: false,
  error: null,
};

function toSlugPreview(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function EventEditorForm({
  mode,
  initialEvent,
  onDone,
}: {
  mode: "create" | "edit";
  initialEvent?: AdminManagedEventRow;
  onDone: () => void;
}) {
  const actionFn =
    mode === "create" ? createAdminEventAction : updateAdminEventAction;
  const [state, formAction, isPending] = useActionState(
    actionFn,
    INITIAL_EVENT_STATE
  );

  const [title, setTitle] = useState(initialEvent?.title ?? "");
  const [slug, setSlug] = useState(initialEvent?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(mode === "edit");

  const copy = adminContent.adminControl.eventsManager;
  const fieldErrors = state.ok ? undefined : state.fieldErrors;

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-5"
    >
      {mode === "edit" && initialEvent ? (
        <input type="hidden" name="originalSlug" value={initialEvent.slug} />
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="min-w-0 space-y-1 lg:col-span-2">
          <label
            htmlFor={`event-${mode}-title`}
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.fields.title}
          </label>
          <input
            id={`event-${mode}-title`}
            name="title"
            type="text"
            required
            maxLength={120}
            value={title}
            onChange={(e) => {
              const nextTitle = e.target.value;
              setTitle(nextTitle);
              if (mode === "create" && !slugEdited) {
                setSlug(toSlugPreview(nextTitle));
              }
            }}
            className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
          />
          {fieldErrors?.title ? (
            <p className="text-[12px] text-[var(--color-accent)]">
              {fieldErrors.title}
            </p>
          ) : null}
        </div>

        <div className="min-w-0 space-y-1">
          <label
            htmlFor={`event-${mode}-slug`}
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.fields.slug}
          </label>
          <input
            id={`event-${mode}-slug`}
            name="slug"
            type="text"
            required
            readOnly={mode === "edit"}
            maxLength={80}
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
            htmlFor={`event-${mode}-quest`}
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.fields.questCode}
          </label>
          <input
            id={`event-${mode}-quest`}
            name="questCode"
            type="text"
            required
            maxLength={16}
            defaultValue={initialEvent?.quest_code ?? "Q-11"}
            className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[13px] uppercase text-[var(--color-text)]"
          />
          {fieldErrors?.questCode ? (
            <p className="text-[12px] text-[var(--color-accent)]">
              {fieldErrors.questCode}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="min-w-0 space-y-1">
          <label
            htmlFor={`event-${mode}-category`}
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.fields.category}
          </label>
          <select
            id={`event-${mode}-category`}
            name="category"
            defaultValue={initialEvent?.category ?? "main"}
            className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[13px] text-[var(--color-text)]"
          >
            <option value="main">{copy.fields.mainCategoryOption}</option>
            <option value="pre">{copy.fields.preCategoryOption}</option>
          </select>
        </div>

        <div className="min-w-0 space-y-1">
          <label
            htmlFor={`event-${mode}-date`}
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.fields.eventDate}
          </label>
          <input
            id={`event-${mode}-date`}
            name="eventDate"
            type="text"
            maxLength={160}
            defaultValue={initialEvent?.event_date ?? "TBA"}
            className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
          />
        </div>

        <div className="min-w-0 space-y-1">
          <label
            htmlFor={`event-${mode}-venue`}
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.fields.venue}
          </label>
          <input
            id={`event-${mode}-venue`}
            name="venue"
            type="text"
            maxLength={160}
            defaultValue={initialEvent?.venue ?? "TBA"}
            className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
          />
        </div>

        <div className="min-w-0 space-y-1">
          <label
            htmlFor={`event-${mode}-sort`}
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.fields.sortOrder}
          </label>
          <input
            id={`event-${mode}-sort`}
            name="sortOrder"
            type="number"
            min={0}
            max={9999}
            defaultValue={initialEvent?.sort_order ?? 110}
            className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[13px] text-[var(--color-text)]"
          />
          {fieldErrors?.sortOrder ? (
            <p className="text-[12px] text-[var(--color-accent)]">
              {fieldErrors.sortOrder}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="min-w-0 space-y-1">
          <label
            htmlFor={`event-${mode}-prize`}
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.fields.prize}
          </label>
          <input
            id={`event-${mode}-prize`}
            name="prize"
            type="text"
            maxLength={160}
            defaultValue={initialEvent?.prize ?? "TBA"}
            className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
          />
        </div>

        <div className="min-w-0 space-y-1">
          <label
            htmlFor={`event-${mode}-fee`}
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.fields.fee}
          </label>
          <input
            id={`event-${mode}-fee`}
            name="fee"
            type="text"
            maxLength={160}
            defaultValue={initialEvent?.fee ?? "TBA"}
            className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
          />
        </div>

        <div className="min-w-0 space-y-1">
          <label
            htmlFor={`event-${mode}-team-size`}
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.fields.teamSize}
          </label>
          <input
            id={`event-${mode}-team-size`}
            name="teamSize"
            type="text"
            maxLength={160}
            defaultValue={initialEvent?.team_size ?? "TBA"}
            className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
          />
        </div>

        <div className="min-w-0 space-y-1">
          <label
            htmlFor={`event-${mode}-poster`}
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.fields.posterUrl}
          </label>
          <input
            id={`event-${mode}-poster`}
            name="posterUrl"
            type="text"
            maxLength={500}
            placeholder="/images/events/metalloscope.svg"
            defaultValue={initialEvent?.poster_url ?? ""}
            className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[13px] text-[var(--color-text)]"
          />
          {fieldErrors?.posterUrl ? (
            <p className="text-[12px] text-[var(--color-accent)]">
              {fieldErrors.posterUrl}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1">
        <label
          htmlFor={`event-${mode}-tagline`}
          className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
        >
          {copy.fields.tagline}
        </label>
        <input
          id={`event-${mode}-tagline`}
          name="tagline"
          type="text"
          maxLength={240}
          defaultValue={initialEvent?.tagline ?? "TBA"}
          className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-1">
          <label
            htmlFor={`event-${mode}-description`}
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.fields.description}
          </label>
          <textarea
            id={`event-${mode}-description`}
            name="description"
            rows={4}
            maxLength={3000}
            defaultValue={initialEvent?.description ?? "TBA"}
            className="w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
          />
        </div>

        <div className="min-w-0 space-y-1">
          <label
            htmlFor={`event-${mode}-rules`}
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.fields.rules}
          </label>
          <textarea
            id={`event-${mode}-rules`}
            name="rules"
            rows={4}
            defaultValue={(initialEvent?.rules ?? ["TBA"]).join("\n")}
            className="w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
          />
          {fieldErrors?.rules ? (
            <p className="text-[12px] text-[var(--color-accent)]">
              {fieldErrors.rules}
            </p>
          ) : null}
        </div>
      </div>

      {state.ok ? (
        <p role="status" className="text-[13px] font-semibold text-[var(--color-text)]">
          {state.data.message}
        </p>
      ) : state.error ? (
        <p role="alert" className="text-[13px] text-[var(--color-accent)]">
          {state.error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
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
          className="min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 font-mono text-[12px] font-semibold uppercase text-[var(--color-text)] hover:border-[var(--color-text)]"
        >
          {copy.cancelEditLabel}
        </button>
      </div>
    </form>
  );
}

export function AdminEventsManager({
  serviceConfigured,
  tableReady,
  tableCode,
  events,
}: AdminEventsManagerProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(null);
  const [rowFeedback, setRowFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [isMutating, startTransition] = useTransition();

  if (!serviceConfigured) {
    return null;
  }

  const copy = adminContent.adminControl.eventsManager;
  const editingEvent = events.find((ev) => ev.slug === editingSlug);

  function handleToggleActive(slug: string, currentActive: boolean) {
    setRowFeedback(null);
    startTransition(async () => {
      const res = await toggleAdminEventActiveAction(slug, !currentActive);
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
      const res = await deleteAdminEventAction(slug);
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
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="font-display text-[24px] font-bold uppercase tracking-wide text-[var(--color-text)] sm:text-[28px]">
            {copy.heading}
          </h2>
          {!tableReady ? (
            <span className="rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--color-accent)]">
              {copy.readOnlyBadge}
            </span>
          ) : null}
        </div>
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
        <EventEditorForm
          key="create-event-form"
          mode="create"
          onDone={() => setShowCreateForm(false)}
        />
      ) : null}

      {editingEvent ? (
        <EventEditorForm
          key={`edit-${editingEvent.slug}`}
          mode="edit"
          initialEvent={editingEvent}
          onDone={() => setEditingSlug(null)}
        />
      ) : null}

      {events.length > 0 ? (
        <div className="space-y-3">
          {events.map((ev) => {
            const hasRegs = ev.registrationCount > 0;
            const isConfirmingDelete = confirmDeleteSlug === ev.slug;

            return (
              <div
                key={ev.slug}
                className="flex flex-col justify-between gap-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[12px] font-semibold text-[var(--color-accent)]">
                      {ev.quest_code}
                    </span>
                    <span className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-muted)]">
                      {ev.category === "pre"
                        ? copy.fields.preCategoryOption
                        : copy.fields.mainCategoryOption}
                    </span>
                    <span
                      className={
                        ev.is_active
                          ? "rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--color-accent)]"
                          : "rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-muted)]"
                      }
                    >
                      {ev.is_active ? copy.activeBadge : copy.archivedBadge}
                    </span>
                  </div>

                  <p className="hud-wrap-anywhere text-[16px] font-semibold text-[var(--color-text)]">
                    {ev.title}
                  </p>
                  <p className="hud-wrap-anywhere font-mono text-[12px] text-[var(--color-muted)]">
                    /{ev.slug} · {ev.registrationCount}{" "}
                    {copy.registrationsSuffix} · {ev.event_date} · {ev.venue}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!tableReady || isMutating}
                    onClick={() => {
                      setShowCreateForm(false);
                      setConfirmDeleteSlug(null);
                      setEditingSlug((prev) =>
                        prev === ev.slug ? null : ev.slug
                      );
                    }}
                    className="min-h-10 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-[12px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {copy.editLabel}
                  </button>

                  <button
                    type="button"
                    disabled={!tableReady || isMutating}
                    onClick={() => handleToggleActive(ev.slug, ev.is_active)}
                    className="min-h-10 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-[12px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {ev.is_active ? copy.archiveLabel : copy.restoreLabel}
                  </button>

                  {isConfirmingDelete ? (
                    <>
                      <button
                        type="button"
                        disabled={!tableReady || isMutating}
                        onClick={() => handleDelete(ev.slug)}
                        className="min-h-10 rounded-[6px] bg-[var(--color-accent)] px-3 py-1.5 font-mono text-[12px] font-semibold uppercase text-[var(--color-accent-text)] disabled:opacity-60"
                      >
                        {copy.confirmDeleteLabel}
                      </button>
                      <button
                        type="button"
                        disabled={!tableReady || isMutating}
                        onClick={() => setConfirmDeleteSlug(null)}
                        className="min-h-10 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-[12px] text-[var(--color-muted)]"
                      >
                        {copy.cancelDeleteLabel}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={!tableReady || isMutating || hasRegs}
                      title={hasRegs ? copy.deleteBlockedHint : undefined}
                      onClick={() => setConfirmDeleteSlug(ev.slug)}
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
      ) : (
        <p className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-[14px] text-[var(--color-muted)]">
          {copy.noEvents}
        </p>
      )}
    </section>
  );
}
