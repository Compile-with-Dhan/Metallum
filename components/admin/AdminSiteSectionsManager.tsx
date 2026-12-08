"use client";

import { useActionState, useState } from "react";
import {
  saveAccommodationSectionAction,
  saveMerchSectionAction,
  saveSponsorsSectionAction,
  saveTeamSectionAction,
  type AdminContentActionState,
} from "@/app/actions/admin-content";
import type { MerchItem } from "@/content/merch";
import { siteContent } from "@/content/site";
import type { SponsorItem } from "@/content/sponsors";
import type { TeamMember } from "@/content/team";
import type {
  LiveAccommodationConfig,
  LiveMerchConfig,
  LiveSiteSectionsResult,
  LiveSponsorsConfig,
  LiveTeamConfig,
  SiteSectionKey,
} from "@/lib/admin-types";

interface AdminSiteSectionsManagerProps {
  serviceConfigured: boolean;
  initialData: LiveSiteSectionsResult;
}

const INITIAL_ACTION_STATE: AdminContentActionState = {
  ok: false,
  error: "",
};

function FeedbackBanner({ state }: { state: AdminContentActionState }) {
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

function MerchEditorTab({
  initialMerch,
  disabled,
}: {
  initialMerch: LiveMerchConfig;
  disabled: boolean;
}) {
  const [intro, setIntro] = useState(initialMerch.intro);
  const [noteHeading, setNoteHeading] = useState(initialMerch.noteHeading);
  const [noteText, setNoteText] = useState(initialMerch.noteText);
  const [items, setItems] = useState<MerchItem[]>(initialMerch.items);
  const [state, formAction, isPending] = useActionState(
    saveMerchSectionAction,
    INITIAL_ACTION_STATE
  );

  const copy = siteContent.adminControl.siteSectionsManager;

  const updateItem = (index: number, patch: Partial<MerchItem>) => {
    setItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    );
  };

  const addSpecRow = (itemIndex: number) => {
    setItems((prev) =>
      prev.map((item, idx) =>
        idx === itemIndex
          ? { ...item, specs: [...item.specs, { label: "", value: "" }] }
          : item
      )
    );
  };

  const updateSpecRow = (
    itemIndex: number,
    specIndex: number,
    key: "label" | "value",
    value: string
  ) => {
    setItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== itemIndex) return item;
        return {
          ...item,
          specs: item.specs.map((spec, sIdx) =>
            sIdx === specIndex ? { ...spec, [key]: value } : spec
          ),
        };
      })
    );
  };

  const removeSpecRow = (itemIndex: number, specIndex: number) => {
    setItems((prev) =>
      prev.map((item, idx) =>
        idx === itemIndex
          ? {
              ...item,
              specs: item.specs.filter((_, sIdx) => sIdx !== specIndex),
            }
          : item
      )
    );
  };

  const addItem = () => {
    if (items.length >= 10) return;
    setItems((prev) => [
      ...prev,
      {
        slug: `metallum-merch-${prev.length + 1}`,
        name: "New Metallum Item",
        edition: "Metallum 8.0 Edition",
        summary: "Official fest apparel.",
        image: "/images/merch/tshirt.jpg",
        imageAlt: "Metallum merchandise",
        price: "INR TBA",
        status: "TBA",
        specs: [{ label: "Material", value: "TBA" }],
      },
    ]);
  };

  const removeItem = (itemIndex: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, idx) => idx !== itemIndex));
  };

  const serializedPayload = JSON.stringify({
    intro,
    noteHeading,
    noteText,
    items,
  });

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="payload" value={serializedPayload} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1 sm:col-span-2">
          <label
            htmlFor="merch-intro"
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.merchFields.intro}
          </label>
          <input
            id="merch-intro"
            type="text"
            maxLength={400}
            value={intro}
            onChange={(e) => setIntro(e.target.value)}
            className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[14px] text-[var(--color-text)]"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="merch-note-heading"
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.merchFields.noteHeading}
          </label>
          <input
            id="merch-note-heading"
            type="text"
            maxLength={120}
            value={noteHeading}
            onChange={(e) => setNoteHeading(e.target.value)}
            className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[14px] text-[var(--color-text)]"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="merch-note-text"
            className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
          >
            {copy.merchFields.noteText}
          </label>
          <input
            id="merch-note-text"
            type="text"
            maxLength={600}
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[14px] text-[var(--color-text)]"
          />
        </div>
      </div>

      <div className="space-y-4">
        {items.map((item, idx) => (
          <div
            key={`${item.slug}-${idx}`}
            className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                ITEM #{idx + 1}
              </span>
              {items.length > 1 ? (
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  className="min-h-9 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)]"
                >
                  {copy.removeLabel}
                </button>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-1">
                <label className="block font-mono text-[11px] font-semibold text-[var(--color-muted)]">
                  {copy.merchFields.title}
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={item.name}
                  onChange={(e) => updateItem(idx, { name: e.target.value })}
                  className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-[11px] font-semibold text-[var(--color-muted)]">
                  {copy.merchFields.edition}
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={item.edition}
                  onChange={(e) => updateItem(idx, { edition: e.target.value })}
                  className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-[11px] font-semibold text-[var(--color-muted)]">
                  {copy.merchFields.price}
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={item.price}
                  onChange={(e) => updateItem(idx, { price: e.target.value })}
                  className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-[11px] font-semibold text-[var(--color-muted)]">
                  {copy.merchFields.status}
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={item.status}
                  onChange={(e) => updateItem(idx, { status: e.target.value })}
                  className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="block font-mono text-[11px] font-semibold text-[var(--color-muted)]">
                  {copy.merchFields.image}
                </label>
                <input
                  type="text"
                  maxLength={500}
                  value={item.image}
                  onChange={(e) => updateItem(idx, { image: e.target.value })}
                  className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)]"
                />
              </div>

              <div className="space-y-1 sm:col-span-2 lg:col-span-3">
                <label className="block font-mono text-[11px] font-semibold text-[var(--color-muted)]">
                  {copy.merchFields.summary}
                </label>
                <textarea
                  rows={2}
                  maxLength={320}
                  value={item.summary}
                  onChange={(e) => updateItem(idx, { summary: e.target.value })}
                  className="w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
                />
              </div>
            </div>

            <div className="space-y-2 border-t border-[var(--color-border)] pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase text-[var(--color-muted)]">
                  {copy.merchFields.specsHeading}
                </span>
                <button
                  type="button"
                  onClick={() => addSpecRow(idx)}
                  className="min-h-9 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)]"
                >
                  {copy.addSpecLabel}
                </button>
              </div>
              {item.specs.map((spec, sIdx) => (
                <div key={sIdx} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                  <input
                    type="text"
                    maxLength={80}
                    placeholder={copy.merchFields.specLabelPlaceholder}
                    value={spec.label}
                    onChange={(e) =>
                      updateSpecRow(idx, sIdx, "label", e.target.value)
                    }
                    className="min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[13px] text-[var(--color-text)]"
                  />
                  <input
                    type="text"
                    maxLength={240}
                    placeholder={copy.merchFields.specValuePlaceholder}
                    value={spec.value}
                    onChange={(e) =>
                      updateSpecRow(idx, sIdx, "value", e.target.value)
                    }
                    className="min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[13px] text-[var(--color-text)]"
                  />
                  <button
                    type="button"
                    onClick={() => removeSpecRow(idx, sIdx)}
                    className="min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[11px] font-semibold text-[var(--color-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-text)]"
                  >
                    {copy.removeLabel}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <FeedbackBanner state={state} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={addItem}
          disabled={items.length >= 10}
          className="min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 font-mono text-[12px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)] disabled:opacity-50"
        >
          {copy.addItemLabel}
        </button>

        <button
          type="submit"
          disabled={disabled || isPending}
          className="min-h-11 rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-accent)] px-5 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-bg)] hover:opacity-90 disabled:opacity-50"
        >
          {isPending ? copy.savingLabel : copy.saveMerchLabel}
        </button>
      </div>
    </form>
  );
}

function AccommodationEditorTab({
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

  const copy = siteContent.adminControl.siteSectionsManager;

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

      <FeedbackBanner state={state} />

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

function SponsorsEditorTab({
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

  const copy = siteContent.adminControl.siteSectionsManager;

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
            placeholder="https://..."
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

      <FeedbackBanner state={state} />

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

function TeamEditorTab({
  initialTeam,
  disabled,
}: {
  initialTeam: LiveTeamConfig;
  disabled: boolean;
}) {
  const [intro, setIntro] = useState(initialTeam.intro);
  const [members, setMembers] = useState<TeamMember[]>(initialTeam.members);
  const [state, formAction, isPending] = useActionState(
    saveTeamSectionAction,
    INITIAL_ACTION_STATE
  );

  const copy = siteContent.adminControl.siteSectionsManager;

  const updateMember = (idx: number, patch: Partial<TeamMember>) => {
    setMembers((prev) =>
      prev.map((member, i) => (i === idx ? { ...member, ...patch } : member))
    );
  };

  const addMember = () => {
    if (members.length >= 60) return;
    setMembers((prev) => [
      ...prev,
      {
        name: "",
        role: "",
        group: "Student Team",
        photoPath: "",
        linkedin: "",
        consentToPublish: true,
      },
    ]);
  };

  const removeMember = (idx: number) => {
    setMembers((prev) => prev.filter((_, i) => i !== idx));
  };

  const serializedPayload = JSON.stringify({
    intro,
    members,
  });

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="payload" value={serializedPayload} />

      <div className="space-y-1">
        <label
          htmlFor="team-intro"
          className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
        >
          {copy.teamFields.intro}
        </label>
        <input
          id="team-intro"
          type="text"
          maxLength={300}
          value={intro}
          onChange={(e) => setIntro(e.target.value)}
          className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[14px] text-[var(--color-text)]"
        />
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-text)]">
            {copy.teamFields.membersHeading}
          </span>
          <button
            type="button"
            onClick={addMember}
            disabled={members.length >= 60}
            className="min-h-9 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)] disabled:opacity-50"
          >
            {copy.addItemLabel}
          </button>
        </div>

        {members.map((member, idx) => (
          <div
            key={idx}
            className="space-y-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 font-mono text-[12px] font-semibold text-[var(--color-text)]">
                <input
                  type="checkbox"
                  checked={member.consentToPublish}
                  onChange={(e) =>
                    updateMember(idx, { consentToPublish: e.target.checked })
                  }
                  className="h-4 w-4 accent-[var(--color-accent)]"
                />
                {copy.teamFields.consentLabel}
              </label>

              <button
                type="button"
                onClick={() => removeMember(idx)}
                className="min-h-9 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--color-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-text)]"
              >
                {copy.removeLabel}
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-1">
                <label className="block font-mono text-[11px] font-semibold text-[var(--color-muted)]">
                  {copy.teamFields.name}
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={member.name}
                  onChange={(e) => updateMember(idx, { name: e.target.value })}
                  className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-[11px] font-semibold text-[var(--color-muted)]">
                  {copy.teamFields.role}
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={member.role}
                  onChange={(e) => updateMember(idx, { role: e.target.value })}
                  className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-[11px] font-semibold text-[var(--color-muted)]">
                  {copy.teamFields.group}
                </label>
                <select
                  value={member.group}
                  onChange={(e) =>
                    updateMember(idx, {
                      group:
                        e.target.value === "Faculty Coordinators"
                          ? "Faculty Coordinators"
                          : "Student Team",
                    })
                  }
                  className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
                >
                  <option value="Student Team">Student Team</option>
                  <option value="Faculty Coordinators">
                    Faculty Coordinators
                  </option>
                </select>
              </div>

              <div className="space-y-1 sm:col-span-2 lg:col-span-1">
                <label className="block font-mono text-[11px] font-semibold text-[var(--color-muted)]">
                  {copy.teamFields.photoPath}
                </label>
                <input
                  type="text"
                  maxLength={500}
                  placeholder="/images/team/member.jpg or https://..."
                  value={member.photoPath}
                  onChange={(e) =>
                    updateMember(idx, { photoPath: e.target.value })
                  }
                  className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)]"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="block font-mono text-[11px] font-semibold text-[var(--color-muted)]">
                  {copy.teamFields.linkedinUrl}
                </label>
                <input
                  type="text"
                  maxLength={500}
                  placeholder="https://linkedin.com/in/..."
                  value={member.linkedin ?? ""}
                  onChange={(e) =>
                    updateMember(idx, { linkedin: e.target.value })
                  }
                  className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)]"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <FeedbackBanner state={state} />

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={disabled || isPending}
          className="min-h-11 rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-accent)] px-5 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-bg)] hover:opacity-90 disabled:opacity-50"
        >
          {isPending ? copy.savingLabel : copy.saveTeamLabel}
        </button>
      </div>
    </form>
  );
}

export function AdminSiteSectionsManager({
  serviceConfigured,
  initialData,
}: AdminSiteSectionsManagerProps) {
  const [activeTab, setActiveTab] = useState<SiteSectionKey>("merch");
  const copy = siteContent.adminControl.siteSectionsManager;
  const saveDisabled = !serviceConfigured || !initialData.tableReady;

  const tabs: Array<{ key: SiteSectionKey; label: string }> = [
    { key: "merch", label: copy.tabs.merch },
    { key: "accommodation", label: copy.tabs.accommodation },
    { key: "sponsors", label: copy.tabs.sponsors },
    { key: "team", label: copy.tabs.team },
  ];

  return (
    <section className="space-y-5 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-display text-[24px] font-bold uppercase tracking-wide text-[var(--color-text)] sm:text-[28px]">
          {copy.heading}
        </h2>
      </div>

      {!initialData.tableReady ? (
        <aside
          role="status"
          className="rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-4 py-3 font-mono text-[12px] font-semibold text-[var(--color-accent)]"
        >
          {copy.notInitializedBanner}
          {initialData.tableCode ? ` (${initialData.tableCode})` : ""}
        </aside>
      ) : null}

      <div
        role="tablist"
        aria-label={copy.heading}
        className="flex flex-wrap gap-2 border-b border-[var(--color-border)] pb-3"
      >
        {tabs.map((tab) => {
          const isSelected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.key)}
              className={
                isSelected
                  ? "min-h-11 rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-accent)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-bg)]"
                  : "min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-text)] hover:border-[var(--color-accent)]"
              }
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "merch" ? (
        <MerchEditorTab
          initialMerch={initialData.merch}
          disabled={saveDisabled}
        />
      ) : null}

      {activeTab === "accommodation" ? (
        <AccommodationEditorTab
          initialAccommodation={initialData.accommodation}
          disabled={saveDisabled}
        />
      ) : null}

      {activeTab === "sponsors" ? (
        <SponsorsEditorTab
          initialSponsors={initialData.sponsors}
          disabled={saveDisabled}
        />
      ) : null}

      {activeTab === "team" ? (
        <TeamEditorTab initialTeam={initialData.team} disabled={saveDisabled} />
      ) : null}
    </section>
  );
}
