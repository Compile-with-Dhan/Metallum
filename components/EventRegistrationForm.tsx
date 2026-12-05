"use client";

import { useActionState } from "react";
import {
  registerForEvent,
  type FormActionState,
} from "@/app/actions/registrations";

interface EventRegistrationFormProps {
  eventSlug: string;
  phoneLabel: string;
  collegeLabel: string;
  submitLabel: string;
  submittingLabel: string;
}

const INITIAL_STATE: FormActionState = { ok: false, message: null };

export function EventRegistrationForm({
  eventSlug,
  phoneLabel,
  collegeLabel,
  submitLabel,
  submittingLabel,
}: EventRegistrationFormProps) {
  const [state, formAction, isPending] = useActionState(
    registerForEvent,
    INITIAL_STATE
  );

  const phoneError = state.fieldErrors?.phone;
  const collegeError = state.fieldErrors?.college;

  return (
    <form action={formAction} className="max-w-[440px] space-y-4">
      <input type="hidden" name="eventSlug" value={eventSlug} />

      <div className="space-y-1">
        <label
          htmlFor="reg-phone"
          className="block text-[14px] font-semibold text-[var(--color-text)]"
        >
          {phoneLabel}
        </label>
        <input
          id="reg-phone"
          name="phone"
          type="tel"
          inputMode="numeric"
          pattern="[0-9]{10}"
          maxLength={10}
          autoComplete="tel-national"
          required
          aria-invalid={Boolean(phoneError)}
          aria-describedby={phoneError ? "reg-phone-error" : undefined}
          className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[16px] text-[var(--color-text)]"
        />
        {phoneError ? (
          <p
            id="reg-phone-error"
            className="text-[14px] text-[var(--color-accent)]"
          >
            {phoneError}
          </p>
        ) : null}
      </div>

      <div className="space-y-1">
        <label
          htmlFor="reg-college"
          className="block text-[14px] font-semibold text-[var(--color-text)]"
        >
          {collegeLabel}
        </label>
        <input
          id="reg-college"
          name="college"
          type="text"
          minLength={2}
          maxLength={120}
          autoComplete="organization"
          required
          aria-invalid={Boolean(collegeError)}
          aria-describedby={collegeError ? "reg-college-error" : undefined}
          className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[16px] text-[var(--color-text)]"
        />
        {collegeError ? (
          <p
            id="reg-college-error"
            className="text-[14px] text-[var(--color-accent)]"
          >
            {collegeError}
          </p>
        ) : null}
      </div>

      {state.message ? (
        <p
          role={state.ok ? "status" : "alert"}
          aria-live={state.ok ? "polite" : "assertive"}
          className={
            state.ok
              ? "text-[14px] font-semibold text-[var(--color-text)]"
              : "text-[14px] text-[var(--color-accent)]"
          }
        >
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="min-h-11 rounded-[6px] bg-[var(--color-accent)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent-text)] hover:-translate-y-0.5 hover:opacity-90 disabled:opacity-60"
      >
        {isPending ? submittingLabel : submitLabel}
      </button>
    </form>
  );
}
