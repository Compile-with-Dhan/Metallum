"use client";

import { useState, useTransition } from "react";
import { sendTestGmailRelayAction } from "@/app/actions/admin-notifications";
import { adminContent } from "@/content/admin";

interface TestGmailRelayButtonProps {
  disabled: boolean;
}

export function TestGmailRelayButton({ disabled }: TestGmailRelayButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(
    null
  );

  function handleClick() {
    if (disabled || isPending) {
      return;
    }
    setStatus(null);
    startTransition(async () => {
      const result = await sendTestGmailRelayAction();
      setStatus(result);
    });
  }

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || isPending}
        className="inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-3.5 py-2 font-mono text-[12px] font-semibold uppercase tracking-wide text-[var(--color-accent)] transition-colors hover:bg-[var(--color-accent)] hover:text-[var(--color-accent-text)] disabled:cursor-not-allowed disabled:opacity-45"
      >
        {isPending
          ? adminContent.adminControl.testEmailSendingLabel
          : adminContent.adminControl.testEmailButtonLabel}
      </button>
      {status ? (
        <p
          role="status"
          className={`font-mono text-[11px] ${
            status.ok
              ? "text-[var(--color-text)]"
              : "text-[var(--color-accent)]"
          }`}
        >
          {status.message}
        </p>
      ) : null}
    </div>
  );
}
