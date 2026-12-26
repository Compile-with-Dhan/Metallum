"use client";

import type { KeyboardEvent } from "react";
import { cn } from "@/lib/cn";

export interface TabOption<T extends string> {
  id: T;
  label: string;
  badge?: number;
}

interface TabsBarProps<T extends string> {
  ariaLabel: string;
  idPrefix: string;
  tabs: ReadonlyArray<TabOption<T>>;
  activeTab: T;
  onSelect: (id: T) => void;
  className?: string;
}

export function TabsBar<T extends string>({
  ariaLabel,
  idPrefix,
  tabs,
  activeTab,
  onSelect,
  className,
}: TabsBarProps<T>) {
  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const count = tabs.length;
    if (count === 0) return;

    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % count;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + count) % count;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = count - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    const target = tabs[nextIndex];
    onSelect(target.id);
    const buttonEl = document.getElementById(`${idPrefix}-tab-${target.id}`);
    buttonEl?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "flex w-full gap-1.5 overflow-x-auto rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5",
        className
      )}
    >
      {tabs.map((tab, index) => {
        const isSelected = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            id={`${idPrefix}-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={isSelected}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => onSelect(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[4px] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]",
              isSelected
                ? "bg-[var(--color-accent)] text-[var(--color-accent-text)]"
                : "border border-transparent text-[var(--color-muted)] hover:border-[var(--color-border)] hover:text-[var(--color-text)]"
            )}
          >
            <span>{tab.label}</span>
            {typeof tab.badge === "number" ? (
              <span
                className={cn(
                  "rounded-[4px] px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums",
                  isSelected
                    ? "bg-[var(--color-bg)] text-[var(--color-text)]"
                    : "bg-[var(--color-accent)] text-[var(--color-accent-text)]"
                )}
              >
                {tab.badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
