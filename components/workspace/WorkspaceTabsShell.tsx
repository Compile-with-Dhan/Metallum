"use client";

import { useState } from "react";
import { workspaceContent } from "@/content/workspace";
import type {
  SelectedTaskPreset,
  WorkspaceDashboardData,
} from "@/lib/workspace-types";
import { AssignedTasksBoard } from "./AssignedTasksBoard";
import { SubmissionReviewQueue } from "./SubmissionReviewQueue";
import { TaskAssignForm } from "./TaskAssignForm";
import { TeamPresenceBoard } from "./TeamPresenceBoard";
import { WorkHistoryList } from "./WorkHistoryList";
import { WorkTimerPanel } from "./WorkTimerPanel";

export type WorkspaceTabId = "work" | "tasks" | "reviews" | "presence";

interface WorkspaceTabsShellProps {
  initialTab: WorkspaceTabId;
  data: WorkspaceDashboardData;
}

export function WorkspaceTabsShell({
  initialTab,
  data,
}: WorkspaceTabsShellProps) {
  const isCoordinator = data.session.role !== "team_member";
  const safeInitialTab: WorkspaceTabId =
    !isCoordinator && (initialTab === "reviews" || initialTab === "presence")
      ? "work"
      : initialTab;

  const [activeTab, setActiveTab] = useState<WorkspaceTabId>(safeInitialTab);
  const [selectedTaskPreset, setSelectedTaskPreset] =
    useState<SelectedTaskPreset | null>(null);

  const tabCopy = workspaceContent.tabs;
  const activeTaskCount = data.assignedTasks.length;

  const tabs: Array<{
    id: WorkspaceTabId;
    label: string;
    badge?: number;
  }> = [
    { id: "work", label: tabCopy.work },
    {
      id: "tasks",
      label: tabCopy.tasks,
      badge: activeTaskCount > 0 ? activeTaskCount : undefined,
    },
    ...(isCoordinator
      ? [
          {
            id: "reviews" as const,
            label: tabCopy.reviews,
            badge:
              data.pendingReviewCount > 0 ? data.pendingReviewCount : undefined,
          },
          {
            id: "presence" as const,
            label: tabCopy.presence,
          },
        ]
      : []),
  ];

  function handleSelectTab(tabId: WorkspaceTabId) {
    setActiveTab(tabId);
    const url = new URL(window.location.href);
    if (tabId === "work") {
      url.searchParams.delete("tab");
    } else {
      url.searchParams.set("tab", tabId);
    }
    window.history.replaceState(null, "", `${url.pathname}${url.search}`);
  }

  function handleLoadInTimer(preset: SelectedTaskPreset) {
    setSelectedTaskPreset({ ...preset });
    handleSelectTab("work");
  }

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Workspace sections"
        className="flex w-full gap-1.5 overflow-x-auto rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5"
      >
        {tabs.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`workspace-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`workspace-panel-${tab.id}`}
              onClick={() => handleSelectTab(tab.id)}
              className={
                isSelected
                  ? "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[4px] bg-[var(--color-accent)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]"
                  : "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[4px] border border-transparent px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-muted)] hover:border-[var(--color-border)] hover:text-[var(--color-text)]"
              }
            >
              <span>{tab.label}</span>
              {typeof tab.badge === "number" ? (
                <span
                  className={
                    isSelected
                      ? "rounded-[4px] bg-[var(--color-bg)] px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[var(--color-text)]"
                      : "rounded-[4px] bg-[var(--color-accent)] px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[var(--color-accent-text)]"
                  }
                >
                  {tab.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div
        id={`workspace-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`workspace-tab-${activeTab}`}
        className="space-y-6"
      >
        {activeTab === "work" ? (
          <div className="space-y-6">
            <WorkTimerPanel
              tablesReady={data.tablesReady}
              serverNowIso={data.serverNowIso}
              departments={data.departments}
              events={data.events}
              assignedTasks={data.assignedTasks}
              openSession={data.openSession}
              presetTask={selectedTaskPreset}
            />
            <WorkHistoryList
              sessions={data.recentSessions}
              departments={data.departments}
              events={data.events}
            />
          </div>
        ) : null}

        {activeTab === "tasks" ? (
          <div className="space-y-6">
            {isCoordinator ? (
              <TaskAssignForm
                role={data.session.role}
                allowedDepartmentSlugs={data.session.departmentSlugs}
                allowedEventSlugs={data.session.eventSlugs}
                departments={data.departments}
                events={data.events}
                assignableMembers={data.assignableMembers}
              />
            ) : null}
            <AssignedTasksBoard
              role={data.session.role}
              currentEmail={data.session.email}
              hasOpenSession={Boolean(data.openSession)}
              departments={data.departments}
              events={data.events}
              myTasks={data.myTasks}
              manageableTasks={data.manageableTasks}
              onLoadInTimer={handleLoadInTimer}
            />
          </div>
        ) : null}

        {activeTab === "reviews" && isCoordinator ? (
          <SubmissionReviewQueue
            currentEmail={data.session.email}
            currentRole={data.session.role}
            items={data.reviewQueue}
            departments={data.departments}
            events={data.events}
          />
        ) : null}

        {activeTab === "presence" && isCoordinator ? (
          <TeamPresenceBoard
            currentUserEmail={data.session.email}
            serverNowIso={data.serverNowIso}
            members={data.presenceMembers}
            departments={data.departments}
            events={data.events}
          />
        ) : null}
      </div>
    </div>
  );
}
