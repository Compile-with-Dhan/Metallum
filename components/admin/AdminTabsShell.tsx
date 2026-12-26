"use client";

import { useState, type ReactNode } from "react";
import { TabsBar } from "@/components/ui/Tabs";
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
      <TabsBar
        ariaLabel="Admin sections"
        idPrefix="admin"
        tabs={tabs}
        activeTab={activeTab}
        onSelect={handleSelectTab}
      />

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
