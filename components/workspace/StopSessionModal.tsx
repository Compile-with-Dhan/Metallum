"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  stopWorkSessionAction,
  type WorkspaceTimerActionResult,
} from "@/app/actions/workspace-timer";
import { workspaceContent } from "@/content/workspace";
import { trapFocusOnTab } from "@/lib/focus-trap";
import { formatDurationHms } from "@/lib/workspace-format";
import type {
  WorkspaceSessionRecord,
  WorkspaceSubmissionItem,
} from "@/lib/workspace-types";
import { WorkProofUploader } from "./WorkProofUploader";

interface StopSessionModalProps {
  open: boolean;
  session: WorkspaceSessionRecord;
  workSeconds: number;
  breakSeconds: number;
  onClose: () => void;
  onSubmitted: () => void;
}

const INITIAL_STOP_STATE: WorkspaceTimerActionResult = {
  ok: false,
  error: "",
};

export function StopSessionModal({
  open,
  session,
  workSeconds,
  breakSeconds,
  onClose,
  onSubmitted,
}: StopSessionModalProps) {
  const [state, formAction, isPending] = useActionState(
    stopWorkSessionAction,
    INITIAL_STOP_STATE
  );
  const [addedFiles, setAddedFiles] = useState<WorkspaceSubmissionItem[]>([]);
  const [removedFileIds, setRemovedFileIds] = useState<string[]>([]);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const summaryRef = useRef<HTMLTextAreaElement | null>(null);
  const onCloseRef = useRef(onClose);
  const onSubmittedRef = useRef(onSubmitted);
  const isPendingRef = useRef(isPending);
  const copy = workspaceContent.stopModal;

  const serverFiles = session.submissions.filter((item) => item.kind === "file");
  const attachedFiles = [
    ...serverFiles.filter((item) => !removedFileIds.includes(item.id)),
    ...addedFiles.filter(
      (added) =>
        !serverFiles.some((existing) => existing.id === added.id) &&
        !removedFileIds.includes(added.id)
    ),
  ];

  function handleFilesChange(nextFiles: WorkspaceSubmissionItem[]) {
    const nextIds = new Set(nextFiles.map((f) => f.id));
    const currentIds = new Set(attachedFiles.map((f) => f.id));
    const newlyAdded = nextFiles.filter((f) => !currentIds.has(f.id));
    const newlyRemoved = attachedFiles
      .filter((f) => !nextIds.has(f.id))
      .map((f) => f.id);

    if (newlyAdded.length > 0) {
      setAddedFiles((prev) => [...prev, ...newlyAdded]);
    }
    if (newlyRemoved.length > 0) {
      setRemovedFileIds((prev) => [...prev, ...newlyRemoved]);
    }
  }

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    onSubmittedRef.current = onSubmitted;
  }, [onSubmitted]);

  useEffect(() => {
    isPendingRef.current = isPending;
  }, [isPending]);

  useEffect(() => {
    if (state.ok) {
      onSubmittedRef.current();
    }
  }, [state.ok]);

  useEffect(() => {
    if (!open) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const rafId = window.requestAnimationFrame(() => {
      summaryRef.current?.focus();
    });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isPendingRef.current) {
        onCloseRef.current();
        return;
      }
      trapFocusOnTab(dialogRef.current, event);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleKeyDown);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [open]);

  if (!open) {
    return null;
  }

  const fieldErrors = state.ok ? undefined : state.fieldErrors;
  const hasFileProof = attachedFiles.length > 0;

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={() => {
        if (!isPending) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="stop-session-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="hud-card-clip w-full max-w-[560px] bg-[var(--color-border)] p-[1px]"
      >
        <div className="hud-card-clip flex max-h-[90dvh] flex-col bg-[var(--color-surface)] shadow-[inset_0_1px_0_var(--color-specular)] lg:bg-[var(--color-surface-glass)] lg:backdrop-blur-md">
          <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[var(--color-border)] p-4 pb-3 sm:px-6 sm:pt-5">
            <div className="min-w-0 space-y-1">
              <h2
                id="stop-session-modal-title"
                className="font-display text-[26px] font-bold uppercase leading-none text-[var(--color-text)] sm:text-[30px]"
              >
                {copy.heading}
              </h2>
              <p className="text-[13px] text-[var(--color-muted)]">
                {copy.subtitle}
              </p>
            </div>
            <button
              type="button"
              disabled={isPending}
              onClick={onClose}
              aria-label={copy.closeAriaLabel}
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] font-mono text-[14px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)] disabled:opacity-50"
            >
              X
            </button>
          </div>

          <div
            data-lenis-prevent
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6"
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-muted)]">
                  {copy.workDurationLabel}
                </p>
                <p className="mt-1 font-mono text-[20px] font-semibold tabular-nums text-[var(--color-text)]">
                  {formatDurationHms(workSeconds)}
                </p>
              </div>
              <div className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-muted)]">
                  {copy.breakDurationLabel}
                </p>
                <p className="mt-1 font-mono text-[20px] font-semibold tabular-nums text-[var(--color-muted)]">
                  {formatDurationHms(breakSeconds)}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              <WorkProofUploader
                sessionId={session.id}
                files={attachedFiles}
                onFilesChange={handleFilesChange}
                disabled={isPending}
              />

              <div
                className={
                  hasFileProof
                    ? "rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-3 py-2 font-mono text-[11px] font-semibold text-[var(--color-accent)]"
                    : "rounded-[4px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-[11px] text-[var(--color-muted)]"
                }
              >
                {hasFileProof
                  ? `${copy.proofReadyPrefix} (${attachedFiles.length} ${attachedFiles.length === 1 ? "FILE" : "FILES"} ATTACHED)`
                  : copy.proofRequiredHint}
              </div>
            </div>

            <form action={formAction} className="mt-4 space-y-4">
              <input type="hidden" name="sessionId" value={session.id} />

              <div className="space-y-1.5">
                <label
                  htmlFor="stop-work-summary"
                  className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
                >
                  {copy.summaryLabel}
                </label>
                <textarea
                  ref={summaryRef}
                  id="stop-work-summary"
                  name="workSummary"
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={4}
                  placeholder={copy.summaryPlaceholder}
                  className="w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[14px] text-[var(--color-text)] placeholder:text-[var(--color-muted)]"
                />
                {fieldErrors?.workSummary ? (
                  <p className="text-[12px] text-[var(--color-accent)]">
                    {fieldErrors.workSummary}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="min-w-0 space-y-1.5 sm:col-span-2">
                  <label
                    htmlFor="stop-proof-url"
                    className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
                  >
                    {hasFileProof
                      ? copy.proofUrlOptionalLabel
                      : copy.proofUrlLabel}
                  </label>
                  <input
                    id="stop-proof-url"
                    name="proofUrl"
                    type="url"
                    maxLength={500}
                    required={!hasFileProof}
                    placeholder={copy.proofUrlPlaceholder}
                    className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-[13px] text-[var(--color-text)] placeholder:text-[var(--color-muted)]"
                  />
                  {fieldErrors?.proofUrl ? (
                    <p className="text-[12px] text-[var(--color-accent)]">
                      {fieldErrors.proofUrl}
                    </p>
                  ) : null}
                </div>

                <div className="min-w-0 space-y-1.5 sm:col-span-2">
                  <label
                    htmlFor="stop-proof-label"
                    className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
                  >
                    {copy.proofLabelLabel}
                  </label>
                  <input
                    id="stop-proof-label"
                    name="proofLabel"
                    type="text"
                    maxLength={120}
                    placeholder={copy.proofLabelPlaceholder}
                    className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[14px] text-[var(--color-text)] placeholder:text-[var(--color-muted)]"
                  />
                  {fieldErrors?.proofLabel ? (
                    <p className="text-[12px] text-[var(--color-accent)]">
                      {fieldErrors.proofLabel}
                    </p>
                  ) : null}
                </div>
              </div>

              {!state.ok && state.error ? (
                <p role="alert" className="font-mono text-[12px] text-[var(--color-accent)]">
                  {state.error}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={onClose}
                  className="min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 font-mono text-[12px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)] disabled:opacity-50"
                >
                  {copy.cancelButtonLabel}
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="hud-btn-press inline-flex min-h-11 disabled:opacity-60"
                >
                  <span className="hud-btn-clip inline-flex min-h-11 items-center bg-[var(--color-accent)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
                    {isPending ? copy.submittingLabel : copy.submitButtonLabel}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
