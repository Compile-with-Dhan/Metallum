"use client";

import { useState, type ReactNode } from "react";
import { adminContent } from "@/content/admin";

export type AdminWorkspaceTabId =
  | "overview"
  | "events"
  | "registrations"
  | "team"
  | "health";

interface AdminTabsShellProps {
  initialTab: AdminWorkspaceTabId;
  overviewPanel: ReactNode;
  eventsPanel: ReactNode;
  registrationsPanel: ReactNode;
  teamPanel: ReactNode;
  healthPanel: ReactNode;
}

export function AdminTabsShell({
  initialTab,
  overviewPanel,
  eventsPanel,
  registrationsPanel,
  teamPanel,
  healthPanel,
}: AdminTabsShellProps) {
  const [activeTab, setActiveTab] = useState<AdminWorkspaceTabId>(initialTab);
  const tabLabels = adminContent.adminControl.workspaceTabs;

  const tabs: Array<{ id: AdminWorkspaceTabId; label: string }> = [
    { id: "overview", label: tabLabels.overview },
    { id: "events", label: tabLabels.eventsCms },
    { id: "registrations", label: tabLabels.registrations },
    { id: "team", label: tabLabels.teamDepts },
    { id: "health", label: tabLabels.health },
  ];

  function handleSelectTab(tabId: AdminWorkspaceTabId) {
    setActiveTab(tabId);
    const url = new URL(window.location.href);
    if (tabId === "overview") {
      url.searchParams.delete("tab");
    } else {
      url.searchParams.set("tab", tabId);
    }
    window.history.replaceState(null, "", `${url.pathname}${url.search}`);
  }

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Admin sections"
        className="flex w-full gap-1.5 overflow-x-auto rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5"
      >
        {tabs.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`admin-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`admin-panel-${tab.id}`}
              onClick={() => handleSelectTab(tab.id)}
              className={
                isSelected
                  ? "min-h-11 shrink-0 rounded-[4px] bg-[var(--color-accent)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]"
                  : "min-h-11 shrink-0 rounded-[4px] border border-transparent px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-muted)] hover:border-[var(--color-border)] hover:text-[var(--color-text)]"
              }
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        id={`admin-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`admin-tab-${activeTab}`}
        className="space-y-6"
      >
        {activeTab === "overview" ? overviewPanel : null}
        {activeTab === "events" ? eventsPanel : null}
        {activeTab === "registrations" ? registrationsPanel : null}
        {activeTab === "team" ? teamPanel : null}
        {activeTab === "health" ? healthPanel : null}
      </div>
    </div>
  );
}
