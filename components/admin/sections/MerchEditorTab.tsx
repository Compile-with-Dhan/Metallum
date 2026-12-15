"use client";

import { useActionState, useState } from "react";
import { saveMerchSectionAction } from "@/app/actions/admin-content";
import type { MerchItem } from "@/content/merch";
import { adminContent } from "@/content/admin";
import type { LiveMerchConfig } from "@/lib/admin-types";
import {
  INITIAL_ACTION_STATE,
  SectionFeedbackBanner,
} from "./SectionFeedbackBanner";

export function MerchEditorTab({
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

  const copy = adminContent.adminControl.siteSectionsManager;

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

      <SectionFeedbackBanner state={state} />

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
