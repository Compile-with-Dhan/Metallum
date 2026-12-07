"use client";

import { useEffect, useRef } from "react";
import type { NavSceneItem, PanelId } from "@/lib/scenes";
import { AboutPanel } from "./panels/AboutPanel";
import { AccommodationPanel } from "./panels/AccommodationPanel";
import { EventsPanel } from "./panels/EventsPanel";
import { SponsorsPanel } from "./panels/SponsorsPanel";
import { TeamPanel } from "./panels/TeamPanel";

interface PanelShellProps {
  activePanel: PanelId | null;
  item: NavSceneItem | null;
  summary: string;
  onClose: () => void;
}

function renderPanelBody(panel: PanelId) {
  switch (panel) {
    case "about":
      return <AboutPanel />;
    case "events":
      return <EventsPanel />;
    case "sponsors":
      return <SponsorsPanel />;
    case "team":
      return <TeamPanel />;
    case "accommodation":
      return <AccommodationPanel />;
  }
}

export function PanelShell({
  activePanel,
  item,
  summary,
  onClose,
}: PanelShellProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    if (!activePanel) return;

    const rafId = window.requestAnimationFrame(() => {
      headingRef.current?.focus();
    });

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activePanel, onClose]);

  const isOpen = activePanel !== null && item !== null;

  return (
    <>
      {isOpen ? (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="fixed inset-0 z-20 lg:left-[220px]"
        />
      ) : null}

      <aside
        role="dialog"
        aria-modal="true"
        aria-hidden={!isOpen}
        aria-label={item ? item.label : "Panel"}
        className={
          isOpen
            ? "fixed inset-0 z-40 flex flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] transition-transform duration-300 ease-out lg:bottom-0 lg:left-[220px] lg:right-auto lg:top-[68px] lg:w-[min(560px,calc(100vw-220px))] lg:translate-x-0"
            : "pointer-events-none fixed inset-0 z-40 flex -translate-x-full flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] transition-transform duration-300 ease-out lg:bottom-0 lg:left-[220px] lg:right-auto lg:top-[68px] lg:w-[min(560px,calc(100vw-220px))]"
        }
      >
        {isOpen ? (
          <>
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-4">
              <p className="font-mono text-[12px] font-semibold tracking-wider text-[var(--color-accent)]">
                {item.number} / {item.label}
              </p>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close panel"
                className="inline-flex h-11 w-11 items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] font-mono text-[14px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)]"
              >
                ✕
              </button>
            </div>

            <div
              data-lenis-prevent
              className="flex-1 space-y-6 overflow-y-auto p-6"
            >
              <h2
                ref={headingRef}
                tabIndex={-1}
                className="font-display text-[36px] font-bold uppercase leading-[0.95] text-[var(--color-text)] outline-none md:text-[44px]"
              >
                {item.label}
              </h2>
              <p className="text-[16px] text-[var(--color-muted)]">{summary}</p>
              {activePanel ? renderPanelBody(activePanel) : null}
            </div>
          </>
        ) : null}
      </aside>
    </>
  );
}
