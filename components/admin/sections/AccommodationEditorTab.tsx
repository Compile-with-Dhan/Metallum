"use client";

import { useActionState, useState } from "react";
import { saveAccommodationSectionAction } from "@/app/actions/admin-content";
import { adminContent } from "@/content/admin";
import type { LiveAccommodationConfig } from "@/lib/admin-types";
import {
  INITIAL_ACTION_STATE,
  SectionFeedbackBanner,
} from "./SectionFeedbackBanner";

export function AccommodationEditorTab({
  initialAccommodation,
  disabled,
}: {
  initialAccommodation: LiveAccommodationConfig;
  disabled: boolean;
}) {
  const [heading, setHeading] = useState(initialAccommodation.heading);
  const [intro, setIntro] = useState(initialAccommodation.intro);
  const [formPlaceholderHeading, setFormPlaceholderHeading] = useState(
    initialAccommodation.formPlaceholderHeading
  );
  const [formPlaceholderText, setFormPlaceholderText] = useState(
    initialAccommodation.formPlaceholderText
  );
  const [signInPrompt, setSignInPrompt] = useState(
    initialAccommodation.signInPrompt
  );
  const [details, setDetails] = useState(initialAccommodation.details);
  const [state, formAction, isPending] = useActionState(
    saveAccommodationSectionAction,
    INITIAL_ACTION_STATE
  );

  const copy = adminContent.adminControl.siteSectionsManager;

  const updateRow = (idx: number, key: "label" | "value", value: string) => {
    setDetails((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [key]: value } : row))
    );
  };

  const addRow = () => {
    if (details.length >= 20) return;
    setDetails((prev) => [...prev, { label: "", value: "TBA" }]);
  };

  const removeRow = (idx: number) => {
    if (details.length <= 1) return;
    setDetails((prev) => prev.filter((_, i) => i !== idx));
  };

  const serializedPayload = JSON.stringify({
    heading,
    intro,
    formPlaceholderHeading,
    formPlaceholderText,
    signInPrompt,
    details,
  });

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="payload" value={serializedPayload} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <label
            htmlFor="acc-heading"
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.accommodationFields.heading}
          </label>
          <input
            id="acc-heading"
            type="text"
            maxLength={120}
            value={heading}
            onChange={(e) => setHeading(e.target.value)}
            className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[14px] text-[var(--color-text)]"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="acc-form-heading"
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.accommodationFields.formHeading}
          </label>
          <input
            id="acc-form-heading"
            type="text"
            maxLength={120}
            value={formPlaceholderHeading}
            onChange={(e) => setFormPlaceholderHeading(e.target.value)}
            className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[14px] text-[var(--color-text)]"
          />
        </div>

        <div className="space-y-1 sm:col-span-2">
          <label
            htmlFor="acc-intro"
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.accommodationFields.intro}
          </label>
          <textarea
            id="acc-intro"
            rows={2}
            maxLength={400}
            value={intro}
            onChange={(e) => setIntro(e.target.value)}
            className="w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[14px] text-[var(--color-text)]"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="acc-form-text"
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.accommodationFields.formText}
          </label>
          <input
            id="acc-form-text"
            type="text"
            maxLength={400}
            value={formPlaceholderText}
            onChange={(e) => setFormPlaceholderText(e.target.value)}
            className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[14px] text-[var(--color-text)]"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="acc-signin-prompt"
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.accommodationFields.signInPrompt}
          </label>
          <input
            id="acc-signin-prompt"
            type="text"
            maxLength={240}
            value={signInPrompt}
            onChange={(e) => setSignInPrompt(e.target.value)}
            className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[14px] text-[var(--color-text)]"
          />
        </div>
      </div>

      <div className="space-y-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-text)]">
            {copy.accommodationFields.detailsHeading}
          </span>
          <button
            type="button"
            onClick={addRow}
            disabled={details.length >= 20}
            className="min-h-9 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)] disabled:opacity-50"
          >
            {copy.addSpecLabel}
          </button>
        </div>

        {details.map((row, idx) => (
          <div key={idx} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <input
              type="text"
              maxLength={120}
              placeholder={copy.accommodationFields.detailLabelPlaceholder}
              value={row.label}
              onChange={(e) => updateRow(idx, "label", e.target.value)}
              className="min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
            />
            <input
              type="text"
              maxLength={300}
              placeholder={copy.accommodationFields.detailValuePlaceholder}
              value={row.value}
              onChange={(e) => updateRow(idx, "value", e.target.value)}
              className="min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
            />
            {details.length > 1 ? (
              <button
                type="button"
                onClick={() => removeRow(idx)}
                className="min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[11px] font-semibold text-[var(--color-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-text)]"
              >
                {copy.removeLabel}
              </button>
            ) : (
              <span />
            )}
          </div>
        ))}
      </div>

      <SectionFeedbackBanner state={state} />

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={disabled || isPending}
          className="min-h-11 rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-accent)] px-5 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-bg)] hover:opacity-90 disabled:opacity-50"
        >
          {isPending ? copy.savingLabel : copy.saveAccommodationLabel}
        </button>
      </div>
    </form>
  );
}
