"use client";

import { useEffect, useRef, useState } from "react";
import { MetallumLogo } from "@/components/MetallumLogo";
import {
  NAV_SCENES,
  type NavSceneItem,
  type PanelId,
  type SceneId,
} from "@/lib/scenes";

interface LeftNavProps {
  activePanel: PanelId | null;
  onSelect: (item: NavSceneItem) => void;
  onHoverPreview: (item: NavSceneItem | null, anchorTop: number | null) => void;
  navLinkRefs: React.MutableRefObject<Partial<Record<SceneId, HTMLAnchorElement | null>>>;
}

export function LeftNav({
  activePanel,
  onSelect,
  onHoverPreview,
  navLinkRefs,
}: LeftNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const enterTimerRef = useRef<number | null>(null);
  const leaveTimerRef = useRef<number | null>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement | null>(null);
  const mobileCloseRef = useRef<HTMLButtonElement | null>(null);

  function clearTimers() {
    if (enterTimerRef.current !== null) {
      window.clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
  }

  useEffect(() => {
    return () => clearTimers();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    mobileCloseRef.current?.focus();

    function handleEsc(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
        mobileTriggerRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [mobileOpen]);

  function schedulePreview(item: NavSceneItem, el: HTMLElement | null) {
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    if (enterTimerRef.current !== null) {
      window.clearTimeout(enterTimerRef.current);
    }

    const rect = el?.getBoundingClientRect();
    const top = rect ? rect.top + rect.height / 2 : null;

    enterTimerRef.current = window.setTimeout(() => {
      onHoverPreview(item, top);
    }, 120);
  }

  function scheduleHidePreview() {
    if (enterTimerRef.current !== null) {
      window.clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current);
    }

    leaveTimerRef.current = window.setTimeout(() => {
      onHoverPreview(null, null);
    }, 200);
  }

  function handlePointerEnter(item: NavSceneItem, el: HTMLAnchorElement) {
    if (!window.matchMedia("(hover: hover)").matches) return;
    schedulePreview(item, el);
  }

  function handlePointerLeave() {
    if (!window.matchMedia("(hover: hover)").matches) return;
    scheduleHidePreview();
  }

  const activeSceneId: SceneId = activePanel ?? "home";

  return (
    <>
      <aside
        aria-label="Stage navigation"
        className="fixed bottom-0 left-0 top-[68px] z-30 hidden w-[220px] flex-col justify-center px-5 lg:flex"
      >
        <div className="mb-6 flex items-center gap-2.5">
          <MetallumLogo className="h-6 w-6 shrink-0" />
          <span className="font-mono text-[11px] font-semibold tracking-widest text-[var(--color-muted)]">
            MENU
          </span>
        </div>

        <nav aria-label="Primary stage sections">
          <ul className="space-y-2">
            {NAV_SCENES.map((item) => {
              const isActive = item.id === activeSceneId;
              return (
                <li key={item.id}>
                  <a
                    ref={(el) => {
                      navLinkRefs.current[item.id] = el;
                    }}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      clearTimers();
                      onHoverPreview(null, null);
                      onSelect(item);
                    }}
                    onMouseEnter={(e) => handlePointerEnter(item, e.currentTarget)}
                    onMouseLeave={handlePointerLeave}
                    onFocus={(e) => schedulePreview(item, e.currentTarget)}
                    onBlur={scheduleHidePreview}
                    className={
                      isActive
                        ? "group flex min-h-11 items-center gap-2 font-display text-[22px] font-bold uppercase leading-none tracking-wide text-[var(--color-accent)]"
                        : "group flex min-h-11 items-center gap-2 font-display text-[22px] font-bold uppercase leading-none tracking-wide text-[var(--color-muted)] transition-colors duration-150 hover:text-[var(--color-text)] focus-visible:text-[var(--color-text)]"
                    }
                  >
                    <span
                      aria-hidden="true"
                      className="hud-nav-marker flex shrink-0 items-center gap-1"
                    >
                      <span className="h-5 w-[2px] bg-[var(--color-accent)]" />
                      <span className="hud-nav-triangle" />
                    </span>
                    <span className="font-mono text-[12px] font-semibold">
                      {item.number}
                    </span>
                    <span className="hud-nav-shift flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span>{item.label}</span>
                      <span className="font-mono text-[10px] font-semibold tracking-wider text-[var(--color-muted)]">
                        {item.tag}
                      </span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      <div className="fixed left-4 top-20 z-30 lg:hidden">
        <button
          ref={mobileTriggerRef}
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-expanded={mobileOpen}
          aria-controls="stage-mobile-nav"
          className="hud-btn-press inline-flex min-h-11"
        >
          <span className="hud-btn-clip inline-flex min-h-11 bg-[var(--color-border)] p-[1px] hover:bg-[var(--color-accent)]">
            <span className="hud-btn-clip inline-flex min-h-[42px] items-center gap-2 bg-[var(--color-surface)] px-3.5 py-2 font-mono text-[12px] font-semibold text-[var(--color-text)]">
              <span className="text-[var(--color-accent)]">MENU</span>
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
              >
                <path d="M3 5h14M3 10h14M3 15h14" strokeLinecap="round" />
              </svg>
            </span>
          </span>
        </button>
      </div>

      {mobileOpen ? (
        <div
          id="stage-mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Stage navigation menu"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[var(--color-bg)] p-6 lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
            <div className="flex items-center gap-2.5">
              <MetallumLogo className="h-6 w-6 shrink-0" />
              <span className="font-mono text-[12px] font-semibold text-[var(--color-accent)]">
                SECTIONS
              </span>
            </div>
            <button
              ref={mobileCloseRef}
              type="button"
              onClick={() => {
                setMobileOpen(false);
                mobileTriggerRef.current?.focus();
              }}
              className="hud-btn-press inline-flex min-h-11"
            >
              <span className="hud-btn-clip inline-flex min-h-11 bg-[var(--color-border)] p-[1px] hover:bg-[var(--color-accent)]">
                <span className="hud-btn-clip inline-flex min-h-[42px] items-center bg-[var(--color-surface)] px-4 py-2 font-mono text-[12px] font-semibold text-[var(--color-text)]">
                  CLOSE
                </span>
              </span>
            </button>
          </div>

          <nav aria-label="Mobile stage links" className="my-auto">
            <ul className="space-y-4">
              {NAV_SCENES.map((item) => {
                const isActive = item.id === activeSceneId;
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        setMobileOpen(false);
                        onSelect(item);
                      }}
                      className={
                        isActive
                          ? "flex min-h-11 flex-wrap items-baseline gap-x-3 gap-y-1 font-display text-[36px] font-bold uppercase leading-none text-[var(--color-accent)]"
                          : "flex min-h-11 flex-wrap items-baseline gap-x-3 gap-y-1 font-display text-[36px] font-bold uppercase leading-none text-[var(--color-text)]"
                      }
                    >
                      <span className="font-mono text-[14px]">{item.number}</span>
                      <span>{item.label}</span>
                      <span className="font-mono text-[12px] font-semibold tracking-wider text-[var(--color-muted)]">
                        {item.tag}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <p className="font-mono text-[12px] text-[var(--color-muted)]">
            TAP A SECTION TO OPEN
          </p>
        </div>
      ) : null}
    </>
  );
}
