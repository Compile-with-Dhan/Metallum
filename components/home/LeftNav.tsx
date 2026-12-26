"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { trapFocusOnTab } from "@/lib/focus-trap";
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
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
  mobileTriggerRef?: React.RefObject<HTMLButtonElement | null>;
  hideTrigger?: boolean;
}

export function StageMenuButton({
  buttonRef,
  onClick,
  expanded,
}: {
  buttonRef?: React.RefObject<HTMLButtonElement | null>;
  onClick: () => void;
  expanded: boolean;
}) {
  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onClick}
      aria-expanded={expanded}
      aria-controls="stage-mobile-nav"
      className="hud-btn-press inline-flex min-h-[44px] min-w-[44px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] lg:hidden"
    >
      <span className="hud-btn-clip inline-flex min-h-[44px] bg-[var(--color-border)] p-[1px] hover:bg-[var(--color-accent)]">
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
  );
}

export function LeftNav({
  activePanel,
  onSelect,
  onHoverPreview,
  navLinkRefs,
  mobileOpen: controlledOpen,
  onMobileOpenChange,
  mobileTriggerRef: externalTriggerRef,
  hideTrigger = false,
}: LeftNavProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const mobileOpen = controlledOpen ?? internalOpen;

  const setMobileOpen = useCallback(
    (next: boolean) => {
      if (onMobileOpenChange) {
        onMobileOpenChange(next);
      } else {
        setInternalOpen(next);
      }
    },
    [onMobileOpenChange]
  );

  const enterTimerRef = useRef<number | null>(null);
  const leaveTimerRef = useRef<number | null>(null);
  const internalTriggerRef = useRef<HTMLButtonElement | null>(null);
  const triggerRef = externalTriggerRef ?? internalTriggerRef;
  const mobileDrawerRef = useRef<HTMLDivElement | null>(null);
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

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const focusId = window.requestAnimationFrame(() => {
      mobileCloseRef.current?.focus();
    });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
        triggerRef.current?.focus();
        return;
      }
      trapFocusOnTab(mobileDrawerRef.current, event);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusId);
      window.removeEventListener("keydown", handleKeyDown);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [mobileOpen, setMobileOpen, triggerRef]);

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
        className="absolute bottom-0 left-0 top-0 z-40 hidden w-[220px] flex-col justify-center px-5 lg:flex"
      >
        <div className="mb-6 flex flex-col items-start gap-2">
          <Image
            src="/images/metallum-2027-logo.webp"
            alt="Metallum 2027"
            width={691}
            height={216}
            unoptimized
            priority
            className="stage-wordmark-logo h-auto w-[178px] select-none object-contain"
          />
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

      {!hideTrigger ? (
        <div className="fixed left-4 top-4 z-40 lg:hidden">
          <StageMenuButton
            buttonRef={triggerRef}
            onClick={() => setMobileOpen(true)}
            expanded={mobileOpen}
          />
        </div>
      ) : null}

      {mobileOpen ? (
        <div
          ref={mobileDrawerRef}
          id="stage-mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Stage navigation menu"
          data-lenis-prevent
          className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col justify-between overflow-y-auto overscroll-contain bg-[var(--color-bg)] px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
            <div className="flex flex-col items-start gap-1">
              <Image
                src="/images/metallum-2027-logo.webp"
                alt="Metallum 2027"
                width={691}
                height={216}
                unoptimized
                className="stage-wordmark-logo h-auto w-[140px] select-none object-contain"
              />
              <span className="font-mono text-[11px] font-semibold tracking-widest text-[var(--color-accent)]">
                SECTIONS
              </span>
            </div>
            <button
              ref={mobileCloseRef}
              type="button"
              aria-label="Close navigation menu"
              onClick={() => {
                setMobileOpen(false);
                triggerRef.current?.focus();
              }}
              className="hud-btn-press inline-flex min-h-[44px] min-w-[44px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
            >
              <span className="hud-btn-clip inline-flex min-h-[44px] bg-[var(--color-border)] p-[1px] hover:bg-[var(--color-accent)]">
                <span className="hud-btn-clip inline-flex min-h-[42px] items-center bg-[var(--color-surface)] px-4 py-2 font-mono text-[12px] font-semibold text-[var(--color-text)]">
                  CLOSE
                </span>
              </span>
            </button>
          </div>

          <nav aria-label="Mobile stage links" className="my-6">
            <ul className="space-y-3">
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
                          ? "flex min-h-11 flex-wrap items-baseline gap-x-3 gap-y-1 font-display text-[32px] font-bold uppercase leading-none text-[var(--color-accent)] sm:text-[36px]"
                          : "flex min-h-11 flex-wrap items-baseline gap-x-3 gap-y-1 font-display text-[32px] font-bold uppercase leading-none text-[var(--color-text)] sm:text-[36px]"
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
