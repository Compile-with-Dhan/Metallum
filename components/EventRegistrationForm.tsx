"use client";

import { useActionState } from "react";
import {
  registerForEvent,
  type FormActionState,
} from "@/app/actions/registrations";

interface EsportsFieldsConfig {
  nameLabel: string;
  idLabel: string;
  idPlaceholder: string;
}

interface EventRegistrationFormProps {
  eventSlug: string;
  phoneLabel: string;
  collegeLabel: string;
  teamNameLabel?: string;
  esportsFields?: EsportsFieldsConfig;
  submitLabel: string;
  submittingLabel: string;
}

const INITIAL_STATE: FormActionState = { ok: false, error: null };

export function EventRegistrationForm({
  eventSlug,
  phoneLabel,
  collegeLabel,
  teamNameLabel = "Team name (optional)",
  esportsFields,
  submitLabel,
  submittingLabel,
}: EventRegistrationFormProps) {
  const [state, formAction, isPending] = useActionState(
    registerForEvent,
    INITIAL_STATE
  );

  const phoneError = state.fieldErrors?.phone;
  const collegeError = state.fieldErrors?.college;
  const teamNameError = state.fieldErrors?.teamName;
  const inGameNameError = state.fieldErrors?.inGameName;
  const inGameIdError = state.fieldErrors?.inGameId;

  return (
    <form action={formAction} className="w-full min-w-0 max-w-[440px] space-y-4">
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
          className="min-h-11 w-full min-w-0 max-w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[16px] text-[var(--color-text)]"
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
          className="min-h-11 w-full min-w-0 max-w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[16px] text-[var(--color-text)]"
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

      {esportsFields ? (
        <>
          <div className="space-y-1">
            <label
              htmlFor="reg-ign-name"
              className="block text-[14px] font-semibold text-[var(--color-text)]"
            >
              {esportsFields.nameLabel}
            </label>
            <input
              id="reg-ign-name"
              name="inGameName"
              type="text"
              minLength={2}
              maxLength={60}
              required
              aria-invalid={Boolean(inGameNameError)}
              aria-describedby={
                inGameNameError ? "reg-ign-name-error" : undefined
              }
              className="min-h-11 w-full min-w-0 max-w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[16px] text-[var(--color-text)]"
            />
            {inGameNameError ? (
              <p
                id="reg-ign-name-error"
                className="text-[14px] text-[var(--color-accent)]"
              >
                {inGameNameError}
              </p>
            ) : null}
          </div>

          <div className="space-y-1">
            <label
              htmlFor="reg-ign-id"
              className="block text-[14px] font-semibold text-[var(--color-text)]"
            >
              {esportsFields.idLabel}
            </label>
            <input
              id="reg-ign-id"
              name="inGameId"
              type="text"
              minLength={2}
              maxLength={60}
              placeholder={esportsFields.idPlaceholder}
              required
              aria-invalid={Boolean(inGameIdError)}
              aria-describedby={inGameIdError ? "reg-ign-id-error" : undefined}
              className="min-h-11 w-full min-w-0 max-w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[16px] text-[var(--color-text)]"
            />
            {inGameIdError ? (
              <p
                id="reg-ign-id-error"
                className="text-[14px] text-[var(--color-accent)]"
              >
                {inGameIdError}
              </p>
            ) : null}
          </div>
        </>
      ) : (
        <div className="space-y-1">
          <label
            htmlFor="reg-team-name"
            className="block text-[14px] font-semibold text-[var(--color-text)]"
          >
            {teamNameLabel}
          </label>
          <input
            id="reg-team-name"
            name="teamName"
            type="text"
            maxLength={120}
            aria-invalid={Boolean(teamNameError)}
            aria-describedby={teamNameError ? "reg-team-name-error" : undefined}
            className="min-h-11 w-full min-w-0 max-w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[16px] text-[var(--color-text)]"
          />
          {teamNameError ? (
            <p
              id="reg-team-name-error"
              className="text-[14px] text-[var(--color-accent)]"
            >
              {teamNameError}
            </p>
          ) : null}
        </div>
      )}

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
