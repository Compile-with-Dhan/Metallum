"use client";

import { useActionState } from "react";
import { adminSignIn, type AdminLoginState } from "@/app/actions/admin-auth";

interface AdminLoginFormProps {
  idLabel: string;
  passwordLabel: string;
  submitLabel: string;
  submittingLabel: string;
}

const INITIAL_STATE: AdminLoginState = { message: null };

export function AdminLoginForm({
  idLabel,
  passwordLabel,
  submitLabel,
  submittingLabel,
}: AdminLoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    adminSignIn,
    INITIAL_STATE
  );

  return (
    <form action={formAction} className="max-w-[400px] space-y-4">
      <div className="space-y-1">
        <label
          htmlFor="adminId"
          className="block text-[14px] font-semibold text-[var(--color-text)]"
        >
          {idLabel}
        </label>
        <input
          id="adminId"
          name="adminId"
          type="text"
          required
          autoComplete="username"
          className="w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[16px] text-[var(--color-text)]"
        />
      </div>

      <div className="space-y-1">
        <label
          htmlFor="password"
          className="block text-[14px] font-semibold text-[var(--color-text)]"
        >
          {passwordLabel}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[16px] text-[var(--color-text)]"
        />
      </div>

      {state.message ? (
        <p role="alert" className="text-[14px] text-[var(--color-accent)]">
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-[6px] bg-[var(--color-accent)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent-text)] disabled:opacity-60"
      >
        {isPending ? submittingLabel : submitLabel}
      </button>
    </form>
  );
}
