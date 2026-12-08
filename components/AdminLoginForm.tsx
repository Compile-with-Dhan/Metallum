"use client";

import { useActionState, useState } from "react";
import { adminSignIn, type AdminLoginState } from "@/app/actions/admin-auth";

interface AdminLoginFormProps {
  idLabel: string;
  passwordLabel: string;
  showPasswordLabel: string;
  hidePasswordLabel: string;
  submitLabel: string;
  submittingLabel: string;
  redirectTo?: string;
}

const INITIAL_STATE: AdminLoginState = { message: null };

export function AdminLoginForm({
  idLabel,
  passwordLabel,
  showPasswordLabel,
  hidePasswordLabel,
  submitLabel,
  submittingLabel,
  redirectTo,
}: AdminLoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    adminSignIn,
    INITIAL_STATE
  );
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="max-w-[400px] space-y-4">
      {redirectTo ? (
        <input type="hidden" name="redirectTo" value={redirectTo} />
      ) : null}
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
          className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[16px] text-[var(--color-text)]"
        />
      </div>

      <div className="space-y-1">
        <label
          htmlFor="password"
          className="block text-[14px] font-semibold text-[var(--color-text)]"
        >
          {passwordLabel}
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] py-2 pl-3 pr-12 text-[16px] text-[var(--color-text)]"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? hidePasswordLabel : showPasswordLabel}
            aria-pressed={showPassword}
            className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded-r-[6px] text-[var(--color-muted)] hover:text-[var(--color-text)]"
          >
            {showPassword ? (
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {state.message ? (
        <p role="alert" className="text-[14px] text-[var(--color-accent)]">
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="btn-3d-primary min-h-11 rounded-[6px] bg-[var(--color-accent)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent-text)] disabled:opacity-60"
      >
        {isPending ? submittingLabel : submitLabel}
      </button>
    </form>
  );
}
