"use client";

import { useActionState } from "react";
import {
  requestAccommodation,
  type FormActionState,
} from "@/app/actions/registrations";

interface AccommodationFormProps {
  phoneLabel: string;
  collegeLabel: string;
  checkInLabel: string;
  checkOutLabel: string;
  submitLabel: string;
  submittingLabel: string;
}

const INITIAL_STATE: FormActionState = { ok: false, error: null };

export function AccommodationForm({
  phoneLabel,
  collegeLabel,
  checkInLabel,
  checkOutLabel,
  submitLabel,
  submittingLabel,
}: AccommodationFormProps) {
  const [state, formAction, isPending] = useActionState(
    requestAccommodation,
    INITIAL_STATE
  );

  const phoneError = state.fieldErrors?.phone;
  const collegeError = state.fieldErrors?.college;
  const checkInError = state.fieldErrors?.checkIn;
  const checkOutError = state.fieldErrors?.checkOut;

  return (
    <form action={formAction} className="w-full min-w-0 max-w-[440px] space-y-4">
      <div className="space-y-1">
        <label
          htmlFor="acc-phone"
          className="block text-[14px] font-semibold text-[var(--color-text)]"
        >
          {phoneLabel}
        </label>
        <input
          id="acc-phone"
          name="phone"
          type="tel"
          inputMode="numeric"
          pattern="[0-9]{10}"
          maxLength={10}
          autoComplete="tel-national"
          required
          aria-invalid={Boolean(phoneError)}
          aria-describedby={phoneError ? "acc-phone-error" : undefined}
          className="min-h-11 w-full min-w-0 max-w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[16px] text-[var(--color-text)]"
        />
        {phoneError ? (
          <p
            id="acc-phone-error"
            className="text-[14px] text-[var(--color-accent)]"
          >
            {phoneError}
          </p>
        ) : null}
      </div>

      <div className="space-y-1">
        <label
          htmlFor="acc-college"
          className="block text-[14px] font-semibold text-[var(--color-text)]"
        >
          {collegeLabel}
        </label>
        <input
          id="acc-college"
          name="college"
          type="text"
          minLength={2}
          maxLength={120}
          autoComplete="organization"
          required
          aria-invalid={Boolean(collegeError)}
          aria-describedby={collegeError ? "acc-college-error" : undefined}
          className="min-h-11 w-full min-w-0 max-w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[16px] text-[var(--color-text)]"
        />
        {collegeError ? (
          <p
            id="acc-college-error"
            className="text-[14px] text-[var(--color-accent)]"
          >
            {collegeError}
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-1">
          <label
            htmlFor="acc-check-in"
            className="block text-[14px] font-semibold text-[var(--color-text)]"
          >
            {checkInLabel}
          </label>
          <input
            id="acc-check-in"
            name="checkIn"
            type="date"
            required
            aria-invalid={Boolean(checkInError)}
            aria-describedby={checkInError ? "acc-check-in-error" : undefined}
            className="min-h-11 w-full min-w-0 max-w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[16px] text-[var(--color-text)]"
          />
          {checkInError ? (
            <p
              id="acc-check-in-error"
              className="text-[14px] text-[var(--color-accent)]"
            >
              {checkInError}
            </p>
          ) : null}
        </div>

        <div className="min-w-0 space-y-1">
          <label
            htmlFor="acc-check-out"
            className="block text-[14px] font-semibold text-[var(--color-text)]"
          >
            {checkOutLabel}
          </label>
          <input
            id="acc-check-out"
            name="checkOut"
            type="date"
            required
            aria-invalid={Boolean(checkOutError)}
            aria-describedby={checkOutError ? "acc-check-out-error" : undefined}
            className="min-h-11 w-full min-w-0 max-w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[16px] text-[var(--color-text)]"
          />
          {checkOutError ? (
            <p
              id="acc-check-out-error"
              className="text-[14px] text-[var(--color-accent)]"
            >
              {checkOutError}
            </p>
          ) : null}
        </div>
      </div>

      {state.ok ? (
        <p
          role="status"
          aria-live="polite"
          className="text-[14px] font-semibold text-[var(--color-text)]"
        >
          {state.data.message}
        </p>
      ) : state.error ? (
        <p
          role="alert"
          aria-live="assertive"
          className="text-[14px] text-[var(--color-accent)]"
        >
          {state.error}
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
