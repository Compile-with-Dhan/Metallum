"use client";

import { useEffect, useRef } from "react";
import type { EventItem } from "@/content/events";
import type {
  LiveAccommodationConfig,
  LiveSponsorsConfig,
  LiveTeamConfig,
} from "@/lib/admin-types";
import { trapFocusOnTab } from "@/lib/focus-trap";
import type { NavSceneItem, PanelId } from "@/lib/scenes";
import { AboutPanel } from "./panels/AboutPanel";
import { AccommodationPanel } from "./panels/AccommodationPanel";
import { EventsPanel } from "./panels/EventsPanel";
import { SponsorsPanel } from "./panels/SponsorsPanel";
import { TeamPanel } from "./panels/TeamPanel";

export interface LivePanelSectionsProp {
  accommodation: LiveAccommodationConfig;
  sponsors: LiveSponsorsConfig;
  team: LiveTeamConfig;
}

interface PanelShellProps {
  activePanel: PanelId | null;
  item: NavSceneItem | null;
  summary: string;
  events?: EventItem[];
  siteSections?: LivePanelSectionsProp;
  onClose: () => void;
}

function renderPanelBody(
  panel: PanelId,
  events?: EventItem[],
  siteSections?: LivePanelSectionsProp
) {
  switch (panel) {
    case "about":
      return <AboutPanel />;
    case "events":
      return <EventsPanel events={events} />;
    case "sponsors":
      return <SponsorsPanel config={siteSections?.sponsors} />;
    case "team":
      return <TeamPanel config={siteSections?.team} />;
    case "accommodation":
      return <AccommodationPanel config={siteSections?.accommodation} />;
  }
}

export function PanelShell({
  activePanel,
  item,
  summary,
  events,
  siteSections,
  onClose,
}: PanelShellProps) {
  const asideRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const isOpen = activePanel !== null && item !== null;

  useEffect(() => {
    if (!isOpen) return;

    const lockScroll = window.innerWidth < 1024;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;

    if (lockScroll) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    }

    const rafId = window.requestAnimationFrame(() => {
      headingRef.current?.focus();
    });

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      trapFocusOnTab(asideRef.current, event);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      if (lockScroll) {
        document.documentElement.style.overflow = prevHtmlOverflow;
        document.body.style.overflow = prevBodyOverflow;
      }
    };
  }, [isOpen, onClose]);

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
        ref={asideRef}
        role="dialog"
        aria-modal="true"
        aria-hidden={!isOpen}
        aria-label={item ? item.label : "Panel"}
        className={
          isOpen
            ? "hud-panel-clip visible fixed inset-0 z-50 flex h-[100dvh] w-full translate-x-0 bg-[var(--color-border)] p-[1px] opacity-100 transition-[transform,opacity] duration-300 ease-out lg:inset-y-0 lg:left-[220px] lg:right-auto lg:z-30 lg:h-auto lg:w-[min(560px,calc(100vw-220px))]"
            : "hud-panel-clip invisible pointer-events-none fixed inset-0 z-50 flex h-[100dvh] w-full -translate-x-full bg-[var(--color-border)] p-[1px] opacity-0 transition-[transform,opacity,visibility] duration-300 ease-out lg:inset-y-0 lg:left-[220px] lg:right-auto lg:z-30 lg:h-auto lg:w-[min(560px,calc(100vw-220px))]"
        }
      >
        <div className="hud-panel-clip flex h-full w-full flex-col bg-[var(--color-surface)] shadow-[inset_0_1px_0_var(--color-specular)] lg:bg-[var(--color-surface-glass)] lg:backdrop-blur-md">
          {isOpen ? (
            <>
              <div className="relative flex shrink-0 items-center justify-between gap-3 overflow-hidden border-b border-[var(--color-border)] px-4 py-3.5 sm:px-6">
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
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-0 h-[1px] w-24 bg-[var(--color-accent)]"
                />

                <div className="relative z-10 flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-[2px] shrink-0 bg-[var(--color-accent)]"
                  />
                  <p className="min-w-0 truncate font-mono text-[12px] font-semibold tracking-wider text-[var(--color-accent)]">
                    {item.number} / {item.label}{" "}
                    <span className="text-[var(--color-muted)]">
                      {"// "}
                      {item.tag}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close panel"
                  className="hud-btn-press relative z-10 inline-flex min-h-[44px] min-w-[44px] shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                >
                  <span className="hud-btn-clip inline-flex h-[44px] w-[44px] bg-[var(--color-border)] p-[1px] hover:bg-[var(--color-accent)]">
                    <span className="hud-btn-clip inline-flex h-full w-full items-center justify-center bg-[var(--color-bg)] font-mono text-[14px] font-semibold text-[var(--color-text)]">
                      ✕
                    </span>
                  </span>
                </button>
              </div>

              <div
                data-lenis-prevent
                className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-5 sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="inline-block h-8 w-[3px] shrink-0 -skew-x-12 bg-[var(--color-accent)] motion-reduce:skew-x-0 md:h-10"
                  />
                  <h2
                    ref={headingRef}
                    tabIndex={-1}
                    className="min-w-0 break-words -skew-x-6 font-display text-[32px] font-bold uppercase leading-[0.95] text-[var(--color-text)] outline-none motion-reduce:skew-x-0 sm:text-[36px] md:text-[44px]"
                  >
                    {item.label}
                  </h2>
                </div>
                <p className="text-[15px] text-[var(--color-muted)] sm:text-[16px]">
                  {summary}
                </p>
                {activePanel
                  ? renderPanelBody(activePanel, events, siteSections)
                  : null}
              </div>
            </>
          ) : null}
        </div>
      </aside>
    </>
  );
}
