"use client";

import { useActionState, useState, useTransition } from "react";
import {
  deleteAdminAccessAction,
  grantAdminAccessAction,
  revokeAdminAccessAction,
  type AdminAccessActionState,
} from "@/app/actions/admin-access";
import { adminContent } from "@/content/admin";
import type { AdminAccessRecord } from "@/lib/admin-types";

interface AdminAccessManagerProps {
  serviceConfigured: boolean;
  tableReady: boolean;
  tableCode: string | null;
  ownerEmails: string[];
  entries: AdminAccessRecord[];
}

const INITIAL_STATE: AdminAccessActionState = {
  ok: false,
  error: null,
};

function formatDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return iso;
  }
  return parsed.toISOString().slice(0, 10);
}

export function AdminAccessManager({
  serviceConfigured,
  tableReady,
  tableCode,
  ownerEmails,
  entries,
}: AdminAccessManagerProps) {
  const [state, formAction, isGrantPending] = useActionState(
    grantAdminAccessAction,
    INITIAL_STATE
  );
  const [confirmRemoveEmail, setConfirmRemoveEmail] = useState<string | null>(
    null
  );
  const [rowMessage, setRowMessage] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [isMutating, startTransition] = useTransition();

  if (!serviceConfigured) {
    return null;
  }

  const copy = adminContent.adminControl.accessManager;
  const fieldErrors = state.ok ? undefined : state.fieldErrors;

  function handleRevokeToggle(email: string, currentlyActive: boolean) {
    setRowMessage(null);
    startTransition(async () => {
      const res = await revokeAdminAccessAction(email, !currentlyActive);
      if (res.ok) {
        setRowMessage({ ok: true, message: res.data.message });
      } else {
        setRowMessage({ ok: false, message: res.error ?? "Update failed." });
      }
    });
  }

  function handleRemove(email: string) {
    setRowMessage(null);
    startTransition(async () => {
      const res = await deleteAdminAccessAction(email);
      setConfirmRemoveEmail(null);
      if (res.ok) {
        setRowMessage({ ok: true, message: res.data.message });
      } else {
        setRowMessage({ ok: false, message: res.error ?? "Remove failed." });
      }
    });
  }

  return (
    <section className="space-y-5 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[24px] font-bold uppercase tracking-wide text-[var(--color-text)] sm:text-[28px]">
          {copy.heading}
        </h2>
        <span className="rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-2.5 py-1 font-mono text-[11px] font-semibold uppercase text-[var(--color-accent)]">
          {copy.accessLevelPrefix}: OWNER
        </span>
      </div>

      {!tableReady ? (
        <aside
          role="status"
          className="rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-4 py-3 font-mono text-[12px] font-semibold text-[var(--color-accent)]"
        >
          {tableCode ? `${copy.setupBanner} (${tableCode})` : copy.setupBanner}
        </aside>
      ) : (
        <form
          action={formAction}
          className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr]">
            <div className="min-w-0 space-y-1">
              <label
                htmlFor="access-email"
                className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
              >
                {copy.emailLabel}
              </label>
              <input
                id="access-email"
                name="email"
                type="email"
                required
                maxLength={254}
                placeholder={copy.emailPlaceholder}
                className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[13px] text-[var(--color-text)] placeholder:text-[var(--color-muted)]"
              />
              {fieldErrors?.email ? (
                <p className="text-[12px] text-[var(--color-accent)]">
                  {fieldErrors.email}
                </p>
              ) : null}
            </div>

            <div className="min-w-0 space-y-1">
              <label
                htmlFor="access-role"
                className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
              >
                {copy.roleLabel}
              </label>
              <select
                id="access-role"
                name="role"
                defaultValue="admin"
                className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)]"
              >
                <option value="admin">{copy.adminRoleOption}</option>
                <option value="coordinator">{copy.coordinatorRoleOption}</option>
              </select>
            </div>

            <div className="min-w-0 space-y-1">
              <label
                htmlFor="access-note"
                className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
              >
                {copy.noteLabel}
              </label>
              <input
                id="access-note"
                name="note"
                type="text"
                maxLength={120}
                placeholder={copy.notePlaceholder}
                className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)] placeholder:text-[var(--color-muted)]"
              />
              {fieldErrors?.note ? (
                <p className="text-[12px] text-[var(--color-accent)]">
                  {fieldErrors.note}
                </p>
              ) : null}
            </div>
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

          <button
            type="submit"
            disabled={isGrantPending}
            className="hud-btn-press inline-flex min-h-11 disabled:opacity-60"
          >
            <span className="hud-btn-clip inline-flex min-h-11 items-center bg-[var(--color-accent)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
              {isGrantPending ? copy.grantingLabel : copy.grantButtonLabel}
            </span>
          </button>
        </form>
      )}

      {rowMessage ? (
        <p
          role={rowMessage.ok ? "status" : "alert"}
          className={
            rowMessage.ok
              ? "font-mono text-[12px] font-semibold text-[var(--color-text)]"
              : "font-mono text-[12px] text-[var(--color-accent)]"
          }
        >
          {rowMessage.message}
        </p>
      ) : null}

      <div className="space-y-2.5">
        {ownerEmails.map((ownerEmail) => (
          <div
            key={ownerEmail}
            className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3"
          >
            <span className="hud-wrap-anywhere font-mono text-[13px] font-semibold text-[var(--color-text)]">
              {ownerEmail}
            </span>
            <span className="rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--color-accent)]">
              {copy.ownerEnvBadge}
            </span>
          </div>
        ))}

        {tableReady && entries.length === 0 ? (
          <p className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-[14px] text-[var(--color-muted)]">
            {copy.noEntries}
          </p>
        ) : null}

        {entries.map((entry) => {
          const isConfirming = confirmRemoveEmail === entry.email;

          return (
            <div
              key={entry.email}
              className="flex flex-col justify-between gap-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="hud-wrap-anywhere font-mono text-[13px] font-semibold text-[var(--color-text)]">
                    {entry.email}
                  </span>
                  <span className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[11px] uppercase text-[var(--color-muted)]">
                    {entry.role}
                  </span>
                  <span
                    className={
                      entry.is_active
                        ? "rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--color-accent)]"
                        : "rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-muted)]"
                    }
                  >
                    {entry.is_active ? copy.activeBadge : copy.revokedBadge}
                  </span>
                </div>
                <p className="hud-wrap-anywhere font-mono text-[11px] text-[var(--color-muted)]">
                  {entry.note ? `${entry.note} · ` : ""}
                  {copy.addedByPrefix}: {entry.added_by} ·{" "}
                  {formatDate(entry.created_at)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() =>
                    handleRevokeToggle(entry.email, entry.is_active)
                  }
                  className="min-h-10 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-[12px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)] disabled:opacity-60"
                >
                  {entry.is_active ? copy.revokeLabel : copy.restoreLabel}
                </button>

                {isConfirming ? (
                  <>
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => handleRemove(entry.email)}
                      className="min-h-10 rounded-[6px] bg-[var(--color-accent)] px-3 py-1.5 font-mono text-[12px] font-semibold uppercase text-[var(--color-accent-text)] disabled:opacity-60"
                    >
                      {copy.confirmRemoveLabel}
                    </button>
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => setConfirmRemoveEmail(null)}
                      className="min-h-10 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-[12px] text-[var(--color-muted)]"
                    >
                      {copy.cancelRemoveLabel}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => setConfirmRemoveEmail(entry.email)}
                    className="min-h-10 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-[12px] font-semibold text-[var(--color-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] disabled:opacity-60"
                  >
                    {copy.removeLabel}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
