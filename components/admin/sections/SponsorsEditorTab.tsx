"use client";

import { useActionState, useState } from "react";
import { saveSponsorsSectionAction } from "@/app/actions/admin-content";
import { adminContent } from "@/content/admin";
import type { SponsorItem } from "@/content/sponsors";
import type { LiveSponsorsConfig } from "@/lib/admin-types";
import {
  INITIAL_ACTION_STATE,
  SectionFeedbackBanner,
} from "./SectionFeedbackBanner";

export function SponsorsEditorTab({
  initialSponsors,
  disabled,
}: {
  initialSponsors: LiveSponsorsConfig;
  disabled: boolean;
}) {
  const [intro, setIntro] = useState(initialSponsors.intro);
  const [emptyMessage, setEmptyMessage] = useState(
    initialSponsors.emptyMessage
  );
  const [contactEmail, setContactEmail] = useState(
    initialSponsors.contactEmail
  );
  const [brochureLink, setBrochureLink] = useState(
    initialSponsors.brochureLink
  );
  const [brochureTba, setBrochureTba] = useState(initialSponsors.brochureTba);
  const [items, setItems] = useState<SponsorItem[]>(initialSponsors.items);
  const [state, formAction, isPending] = useActionState(
    saveSponsorsSectionAction,
    INITIAL_ACTION_STATE
  );

  const copy = adminContent.adminControl.siteSectionsManager;

  const updateSponsor = (idx: number, patch: Partial<SponsorItem>) => {
    setItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const addSponsor = () => {
    if (items.length >= 50) return;
    setItems((prev) => [
      ...prev,
      {
        name: "",
        tier: "Partner",
        website: "",
        logoPath: "",
        permitted: true,
      },
    ]);
  };

  const removeSponsor = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const serializedPayload = JSON.stringify({
    intro,
    emptyMessage,
    contactEmail,
    brochureLink,
    brochureTba,
    items,
  });

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="payload" value={serializedPayload} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1 sm:col-span-2">
          <label
            htmlFor="sponsors-intro"
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.sponsorsFields.intro}
          </label>
          <input
            id="sponsors-intro"
            type="text"
            maxLength={400}
            value={intro}
            onChange={(e) => setIntro(e.target.value)}
            className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[14px] text-[var(--color-text)]"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="sponsors-empty"
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.sponsorsFields.emptyMessage}
          </label>
          <input
            id="sponsors-empty"
            type="text"
            maxLength={240}
            value={emptyMessage}
            onChange={(e) => setEmptyMessage(e.target.value)}
            className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[14px] text-[var(--color-text)]"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="sponsors-email"
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.sponsorsFields.contactEmail}
          </label>
          <input
            id="sponsors-email"
            type="text"
            maxLength={254}
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-[13px] text-[var(--color-text)]"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="sponsors-brochure"
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.sponsorsFields.brochureLink}
          </label>
          <input
            id="sponsors-brochure"
            type="text"
            maxLength={500}
            placeholder="/brochure/file.pdf or https://..."
            value={brochureLink}
            onChange={(e) => setBrochureLink(e.target.value)}
            className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)]"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="sponsors-brochure-tba"
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.sponsorsFields.brochureTba}
          </label>
          <input
            id="sponsors-brochure-tba"
            type="text"
            maxLength={80}
            value={brochureTba}
            onChange={(e) => setBrochureTba(e.target.value)}
            className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[14px] text-[var(--color-text)]"
          />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-text)]">
            {copy.sponsorsFields.itemsHeading}
          </span>
          <button
            type="button"
            onClick={addSponsor}
            disabled={items.length >= 50}
            className="min-h-9 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)] disabled:opacity-50"
          >
            {copy.addItemLabel}
          </button>
        </div>

        {items.map((sponsor, idx) => (
          <div
            key={idx}
            className="space-y-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 font-mono text-[12px] font-semibold text-[var(--color-text)]">
                <input
                  type="checkbox"
                  checked={sponsor.permitted}
                  onChange={(e) =>
                    updateSponsor(idx, { permitted: e.target.checked })
                  }
                  className="h-4 w-4 accent-[var(--color-accent)]"
                />
                {copy.sponsorsFields.permittedLabel}
              </label>

              <button
                type="button"
                onClick={() => removeSponsor(idx)}
                className="min-h-9 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--color-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-text)]"
              >
                {copy.removeLabel}
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="block font-mono text-[11px] font-semibold text-[var(--color-muted)]">
                  {copy.sponsorsFields.name}
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={sponsor.name}
                  onChange={(e) => updateSponsor(idx, { name: e.target.value })}
                  className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-[11px] font-semibold text-[var(--color-muted)]">
                  {copy.sponsorsFields.tier}
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={sponsor.tier}
                  onChange={(e) => updateSponsor(idx, { tier: e.target.value })}
                  className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-[11px] font-semibold text-[var(--color-muted)]">
                  {copy.sponsorsFields.websiteUrl}
                </label>
                <input
                  type="text"
                  maxLength={500}
                  placeholder="https://..."
                  value={sponsor.website}
                  onChange={(e) =>
                    updateSponsor(idx, { website: e.target.value })
                  }
                  className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)]"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-[11px] font-semibold text-[var(--color-muted)]">
                  {copy.sponsorsFields.logoPath}
                </label>
                <input
                  type="text"
                  maxLength={500}
                  placeholder="/images/sponsors/logo.png or https://..."
                  value={sponsor.logoPath}
                  onChange={(e) =>
                    updateSponsor(idx, { logoPath: e.target.value })
                  }
                  className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)]"
                />
              </div>
            </div>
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
          {isPending ? copy.savingLabel : copy.saveSponsorsLabel}
        </button>
      </div>
    </form>
  );
}
