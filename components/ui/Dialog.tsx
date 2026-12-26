"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./Button";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  closeLabel?: string;
  dismissible?: boolean;
  className?: string;
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  closeLabel = "Close",
  dismissible = true,
  className,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      const prevHtmlOverflow = document.documentElement.style.overflow;
      const prevBodyOverflow = document.body.style.overflow;
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";

      return () => {
        if (dialog.open) {
          dialog.close();
        }
        document.documentElement.style.overflow = prevHtmlOverflow;
        document.body.style.overflow = prevBodyOverflow;
      };
    }

    if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  if (!open) {
    return null;
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      data-lenis-prevent
      onCancel={(event) => {
        event.preventDefault();
        if (dismissible) {
          onClose();
        }
      }}
      onClick={(event) => {
        if (dismissible && event.target === dialogRef.current) {
          onClose();
        }
      }}
      className={cn(
        "m-auto w-[min(calc(100vw-2rem),480px)] rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-0 text-[var(--color-text)] shadow-[inset_0_1px_0_var(--color-specular)] backdrop:bg-black/70 lg:bg-[var(--color-surface-glass)] lg:backdrop-blur-md",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3 border-b border-[var(--color-border)] p-4 sm:px-5">
        <div className="min-w-0 space-y-1">
          <h2
            id={titleId}
            className="font-display text-[24px] font-bold uppercase leading-none text-[var(--color-text)]"
          >
            {title}
          </h2>
          {description ? (
            <p
              id={descriptionId}
              className="text-[13px] leading-snug text-[var(--color-muted)]"
            >
              {description}
            </p>
          ) : null}
        </div>
        {dismissible ? (
          <Button
            variant="outline"
            size="icon"
            onClick={onClose}
            aria-label={closeLabel}
            className="h-9 w-9 font-mono text-[13px]"
          >
            X
          </Button>
        ) : null}
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </dialog>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel: string;
  confirmingLabel?: string;
  cancelLabel?: string;
  isPending?: boolean;
  errorMessage?: string | null;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  confirmingLabel,
  cancelLabel = "Cancel",
  isPending = false,
  errorMessage,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      dismissible={!isPending}
    >
      <div className="space-y-4">
        {errorMessage ? (
          <p
            role="alert"
            className="rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-3 py-2 font-mono text-[12px] text-[var(--color-accent)]"
          >
            {errorMessage}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <Button
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={onClose}
            className="min-h-11 px-4"
          >
            {cancelLabel}
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={isPending}
            onClick={onConfirm}
            className="min-h-11 px-4"
          >
            {isPending && confirmingLabel ? confirmingLabel : confirmLabel}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
