"use client";

import { useEffect, useRef } from "react";
import { type LivePanelSectionsProp } from "@/components/home/PanelShell";
import { AboutPanel } from "@/components/home/panels/AboutPanel";
import { AccommodationPanel } from "@/components/home/panels/AccommodationPanel";
import { EventsPanel } from "@/components/home/panels/EventsPanel";
import { SponsorsPanel } from "@/components/home/panels/SponsorsPanel";
import { TeamPanel } from "@/components/home/panels/TeamPanel";
import type { EventItem } from "@/content/events";
import { trapFocusOnTab } from "@/lib/focus-trap";
import type { NavSceneItem, PanelId } from "@/lib/scenes";

interface LabPanelDrawerProps {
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

export function LabPanelDrawer({
  activePanel,
  item,
  summary,
  events,
  siteSections,
  onClose,
}: LabPanelDrawerProps) {
  const asideRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const isOpen = activePanel !== null && item !== null;

  useEffect(() => {
    if (!isOpen) return;

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlPaddingRight = document.documentElement.style.paddingRight;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.documentElement.style.paddingRight = `${scrollbarWidth}px`;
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
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.paddingRight = prevHtmlPaddingRight;
    };
  }, [isOpen, onClose]);

  return (
    <>
      {isOpen ? (
        <div
          aria-hidden="true"
          data-lenis-prevent
          onClick={onClose}
          onWheel={(event) => event.stopPropagation()}
          className="fixed inset-0 z-30 bg-black/45 transition-opacity duration-200"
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
            ? "lab-drawer-surface visible fixed inset-0 z-50 flex h-[100dvh] w-full translate-x-0 flex-col border border-[rgba(218,165,92,0.35)] opacity-100 transition-[transform,opacity,visibility] duration-250 ease-out lg:inset-auto lg:bottom-5 lg:left-[104px] lg:top-[76px] lg:z-40 lg:h-auto lg:w-[min(560px,calc(100vw-180px))] lg:rounded-[12px]"
            : "lab-drawer-surface invisible pointer-events-none fixed inset-0 z-50 flex h-[100dvh] w-full -translate-x-full flex-col border border-[rgba(218,165,92,0.35)] opacity-0 transition-[transform,opacity,visibility] duration-250 ease-out lg:inset-auto lg:bottom-5 lg:left-[104px] lg:top-[76px] lg:z-40 lg:h-auto lg:w-[min(560px,calc(100vw-180px))] lg:rounded-[12px]"
        }
      >
        {isOpen ? (
          <>
            <div className="relative flex shrink-0 items-center justify-between gap-3 border-b border-[rgba(218,165,92,0.22)] px-4 py-3.5 sm:px-6">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 h-[1px] w-24 bg-[var(--color-accent)]"
              />

              <div className="relative z-10 flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-3.5 w-[2px] shrink-0 bg-[var(--color-accent)]"
                />
                <p className="min-w-0 truncate font-mono text-[12px] font-semibold tracking-wider text-[#e2b870]">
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
                className="lab-bronze-pill relative z-10 inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center font-mono text-[14px] font-semibold transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
              >
                ✕
              </button>
            </div>

            <div
              data-lenis-prevent
              style={{ WebkitOverflowScrolling: "touch", touchAction: "pan-y" }}
              className="lab-drawer-scroll min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-5 sm:px-6"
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
      </aside>
    </>
  );
}
