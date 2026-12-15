"use client";

import { useState } from "react";
import { adminContent } from "@/content/admin";
import type {
  LiveSiteSectionsResult,
  SiteSectionKey,
} from "@/lib/admin-types";
import { AccommodationEditorTab } from "./sections/AccommodationEditorTab";
import { MerchEditorTab } from "./sections/MerchEditorTab";
import { SponsorsEditorTab } from "./sections/SponsorsEditorTab";
import { TeamEditorTab } from "./sections/TeamEditorTab";

interface AdminSiteSectionsManagerProps {
  serviceConfigured: boolean;
  initialData: LiveSiteSectionsResult;
}

export function AdminSiteSectionsManager({
  serviceConfigured,
  initialData,
}: AdminSiteSectionsManagerProps) {
  const [activeTab, setActiveTab] = useState<SiteSectionKey>("merch");
  const copy = adminContent.adminControl.siteSectionsManager;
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
                  ? "min-h-11 rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-accent)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]"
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
