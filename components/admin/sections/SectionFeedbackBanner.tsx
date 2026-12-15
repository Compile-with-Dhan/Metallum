"use client";

import type { AdminContentActionState } from "@/app/actions/admin-content";

export const INITIAL_ACTION_STATE: AdminContentActionState = {
  ok: false,
  error: "",
};

export function SectionFeedbackBanner({
  state,
}: {
  state: AdminContentActionState;
}) {
  if (state.ok) {
    return (
      <p
        role="status"
        className="rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-3 py-2 font-mono text-[12px] font-semibold text-[var(--color-accent)]"
      >
        {state.data.message}
      </p>
    );
  }
  if (state.error) {
    return (
      <p
        role="alert"
        className="rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-3 py-2 font-mono text-[12px] font-semibold text-[var(--color-accent)]"
      >
        {state.error}
      </p>
    );
  }
  return null;
}
