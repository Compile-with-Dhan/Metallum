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
            ? "hud-panel-clip visible fixed inset-0 z-40 flex translate-x-0 bg-[var(--color-border)] p-[1px] opacity-100 transition-[transform,opacity] duration-300 ease-out lg:bottom-0 lg:left-[220px] lg:right-auto lg:top-[68px] lg:z-30 lg:w-[min(560px,calc(100vw-220px))]"
            : "hud-panel-clip invisible pointer-events-none fixed inset-0 z-40 flex -translate-x-full bg-[var(--color-border)] p-[1px] opacity-0 transition-[transform,opacity,visibility] duration-300 ease-out lg:bottom-0 lg:left-[220px] lg:right-auto lg:top-[68px] lg:z-30 lg:w-[min(560px,calc(100vw-220px))]"
        }
      >
        <div className="hud-panel-clip flex h-full w-full flex-col bg-[var(--color-surface)]">
          {isOpen ? (
            <>
              <div className="relative flex items-center justify-between overflow-hidden border-b border-[var(--color-border)] px-6 py-4">
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full text-[var(--color-text)] opacity-[0.06] motion-reduce:hidden"
                >
                  <defs>
                    <pattern
                      id="hud-panel-halftone"
                      width="8"
                      height="8"
                      patternUnits="userSpaceOnUse"
                    >
                      <circle cx="2" cy="2" r="1" fill="currentColor" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#hud-panel-halftone)" />
                </svg>

                <p className="relative z-10 font-mono text-[12px] font-semibold tracking-wider text-[var(--color-accent)]">
                  {item.number} / {item.label}{" "}
                  <span className="text-[var(--color-muted)]">
                    {"// "}
                    {item.tag}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close panel"
                  className="hud-btn-press relative z-10 inline-flex h-11 w-11"
                >
                  <span className="hud-btn-clip inline-flex h-full w-full bg-[var(--color-border)] p-[1px] hover:bg-[var(--color-accent)]">
                    <span className="hud-btn-clip inline-flex h-full w-full items-center justify-center bg-[var(--color-bg)] font-mono text-[14px] font-semibold text-[var(--color-text)]">
                      ✕
                    </span>
                  </span>
                </button>
              </div>

              <div
                data-lenis-prevent
                className="flex-1 space-y-6 overflow-y-auto p-6"
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="inline-block h-8 w-[3px] -skew-x-12 bg-[var(--color-accent)] motion-reduce:skew-x-0 md:h-10"
                  />
                  <h2
                    ref={headingRef}
                    tabIndex={-1}
                    className="-skew-x-6 font-display text-[36px] font-bold uppercase leading-[0.95] text-[var(--color-text)] outline-none motion-reduce:skew-x-0 md:text-[44px]"
                  >
                    {item.label}
                  </h2>
                </div>
                <p className="text-[16px] text-[var(--color-muted)]">{summary}</p>
                {activePanel ? renderPanelBody(activePanel) : null}
              </div>
            </>
          ) : null}
        </div>
      </aside>
    </>
  );
}
