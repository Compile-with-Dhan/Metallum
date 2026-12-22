"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import { MetallumLogo } from "@/components/MetallumLogo";
import {
  SOCIAL_BRAND_HOVER_CLASS,
  SOCIAL_BULGE_BASE_CLASS,
  SocialIcon,
} from "@/components/SocialIcon";
import { siteContent } from "@/content/site";
import { socialContent } from "@/content/social";
import { trapFocusOnTab } from "@/lib/focus-trap";
import { NAV_SCENES, type NavSceneItem, type PanelId } from "@/lib/scenes";
import { SunThemeToggle } from "./SunThemeToggle";

interface LabCinemaHudProps {
  activePanel: PanelId | null;
  isLightTheme: boolean;
  showcaseCleanMode: boolean;
  effectiveVideoEnabled: boolean;
  onToggleTheme: () => void;
  onToggleVideo: () => void;
  onToggleShowcase: () => void;
  onSelectHome: () => void;
  onOpenPanel: (panelId: PanelId) => void;
  onHoverPreview?: (item: NavSceneItem | null, anchorTop: number | null) => void;
  navLinkRefs?: React.MutableRefObject<Partial<Record<string, HTMLAnchorElement | null>>>;
  mobileTriggerRef?: RefObject<HTMLButtonElement | null>;
}

type RailAction =
  | { kind: "home"; id: string; label: string; icon: "home" }
  | { kind: "panel"; id: PanelId; label: string; icon: "events" | "sponsors" | "team" | "about" }
  | { kind: "link"; id: string; label: string; href: string; icon: "merch" };

const LEFT_RAIL_ITEMS: readonly RailAction[] = [
  { kind: "home", id: "home", label: "Home", icon: "home" },
  { kind: "panel", id: "about", label: "About", icon: "about" },
  { kind: "panel", id: "events", label: "Events", icon: "events" },
  { kind: "panel", id: "sponsors", label: "Sponsors", icon: "sponsors" },
  { kind: "panel", id: "team", label: "Team", icon: "team" },
  { kind: "link", id: "merch", label: "Merch", href: "/merch", icon: "merch" },
];

function RailSvgIcon({
  icon,
}: {
  icon: "home" | "events" | "sponsors" | "team" | "about" | "merch";
}) {
  switch (icon) {
    case "home":
      return (
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="square"
        >
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20h14V9.5" />
          <path d="M9.5 20v-6h5v6" />
        </svg>
      );
    case "events":
      return (
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="square"
        >
          <polygon points="12 2 19 6 19 18 12 22 5 18 5 6" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case "sponsors":
      return (
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="square"
        >
          <path d="M6 4h12l3 6-9 11L3 10z" />
          <path d="M3 10h18" />
        </svg>
      );
    case "team":
      return (
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="square"
        >
          <circle cx="9" cy="8" r="3" />
          <path d="M3 19c0-3 2.7-5 6-5s6 2 6 5" />
          <circle cx="17" cy="9" r="2.2" />
          <path d="M16.5 14.5c2.5.4 4.5 2 4.5 4.5" />
        </svg>
      );
    case "about":
      return (
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="square"
        >
          <polygon points="12 3 20 8 20 16 12 21 4 16 4 8" />
          <path d="M12 11v5" />
          <circle cx="12" cy="8" r="0.7" fill="currentColor" />
        </svg>
      );
    case "merch":
      return (
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="square"
        >
          <path d="M8 5l4 2 4-2 5 3-2 4-3-1v9H8v-9l-3 1-2-4z" />
        </svg>
      );
  }
}

export function LabCinemaHud({
  activePanel,
  isLightTheme,
  showcaseCleanMode,
  effectiveVideoEnabled,
  onToggleTheme,
  onToggleVideo,
  onToggleShowcase,
  onSelectHome,
  onOpenPanel,
  onHoverPreview,
  navLinkRefs,
  mobileTriggerRef,
}: LabCinemaHudProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileSheetRef = useRef<HTMLDivElement | null>(null);
  const mobileCloseRef = useRef<HTMLButtonElement | null>(null);
  const activeSocialLinks = socialContent.links.filter(
    (item) => item.href.trim().length > 0
  );

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const rafId = window.requestAnimationFrame(() => {
      mobileCloseRef.current?.focus();
    });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        mobileTriggerRef?.current?.focus();
        return;
      }
      trapFocusOnTab(mobileSheetRef.current, event);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleKeyDown);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [mobileMenuOpen, mobileTriggerRef]);

  function findSceneItem(panelId: PanelId | null): NavSceneItem | null {
    return NAV_SCENES.find((entry) => entry.panel === panelId) ?? null;
  }

  return (
    <>
      <header className="lab-mobile-bar fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between px-3 lg:hidden">
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onSelectHome();
          }}
          className="inline-flex min-h-10 items-center gap-2 focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
        >
          <MetallumLogo variant="metallic" className="h-7 w-7 shrink-0" />
          <span
            className={
              isLightTheme
                ? "font-mono text-[12px] font-semibold tracking-[0.14em] text-[#9e3e08]"
                : "font-mono text-[12px] font-semibold tracking-[0.14em] text-[#e2b870]"
            }
          >
            8.0
          </span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={effectiveVideoEnabled}
            aria-label={siteContent.labStage.controls.videoAriaLabel}
            onClick={onToggleVideo}
            className={
              effectiveVideoEnabled
                ? "inline-flex min-h-10 items-center rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-accent)]"
                : "inline-flex min-h-10 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]"
            }
          >
            {effectiveVideoEnabled ? "VIDEO" : "LITE"}
          </button>

          <div className="flex min-h-10 min-w-10 items-center justify-center">
            <SunThemeToggle
              isLight={isLightTheme}
              onToggle={onToggleTheme}
              lightLabel={siteContent.labStage.controls.sunToLightLabel}
              darkLabel={siteContent.labStage.controls.sunToDarkLabel}
            />
          </div>

          <button
            ref={mobileTriggerRef}
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="lab-mobile-sheet"
            aria-label="Toggle navigation"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[6px] border border-[rgba(218,165,92,0.34)] bg-[var(--color-surface)] text-[var(--color-text)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
          >
            {mobileMenuOpen ? (
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
              >
                <path d="M5 5l10 10M15 5l-10 10" strokeLinecap="round" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
              >
                <path d="M3 5h14M3 10h14M3 15h14" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>
      </header>

      <div className="pointer-events-none fixed inset-x-0 top-0 z-40 hidden items-center justify-between gap-2 px-6 pt-[max(0.75rem,env(safe-area-inset-top))] lg:flex">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onSelectHome}
            className="lab-bronze-pill inline-flex min-h-11 items-center gap-2 px-3 py-1.5 font-display text-[18px] font-bold uppercase tracking-wider transition-colors hover:border-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
          >
            <MetallumLogo variant="metallic" className="h-8 w-9 shrink-0" />
            <span className="font-mono text-[12px] font-semibold tracking-[0.14em] text-[#e2b870]">
              8.0
            </span>
          </button>
        </div>

        <nav
          aria-label="Cinema quick dock"
          className="lab-top-dock pointer-events-auto hidden items-center gap-6 px-10 py-2 lg:flex"
        >
          <button
            type="button"
            onClick={() => onOpenPanel("accommodation")}
            className={
              activePanel === "accommodation"
                ? "inline-flex min-h-11 items-center font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent)]"
                : "inline-flex min-h-11 items-center font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-text)] transition-colors hover:text-[var(--color-accent)]"
            }
          >
            ACCOMMODATION
          </button>

          <button
            type="button"
            onClick={() => onOpenPanel("events")}
            className="group relative inline-flex min-h-11 flex-col items-center justify-center px-1"
          >
            <span className="font-mono text-[9px] font-semibold uppercase leading-none tracking-[0.18em] text-[#e2b870]">
              LIVE QUESTS
            </span>
            <span
              className={
                activePanel === "events"
                  ? "mt-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent)]"
                  : "mt-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-text)] transition-colors group-hover:text-[var(--color-accent)]"
              }
            >
              EVENTS
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenPanel("sponsors")}
            className={
              activePanel === "sponsors"
                ? "inline-flex min-h-11 items-center font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent)]"
                : "inline-flex min-h-11 items-center font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-text)] transition-colors hover:text-[var(--color-accent)]"
            }
          >
            SPONSORS
          </button>
        </nav>

        <div className="pointer-events-auto flex items-center gap-2">
          <SunThemeToggle
            isLight={isLightTheme}
            onToggle={onToggleTheme}
            lightLabel={siteContent.labStage.controls.sunToLightLabel}
            darkLabel={siteContent.labStage.controls.sunToDarkLabel}
          />

          <button
            type="button"
            onClick={() => onOpenPanel("events")}
            className="lab-bronze-pill lab-explore-cta group inline-flex min-h-11 items-center gap-1.5 px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
          >
            <span>EXPLORE QUESTS</span>
            <svg
              aria-hidden="true"
              width="12"
              height="12"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none"
            >
              <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="square" />
            </svg>
          </button>

          <button
            type="button"
            onClick={onToggleShowcase}
            aria-pressed={showcaseCleanMode}
            title={
              showcaseCleanMode
                ? "Show admin sandbox bar (H)"
                : "Hide admin sandbox bar (H)"
            }
            aria-label={
              showcaseCleanMode
                ? "Show admin sandbox bar"
                : "Hide admin sandbox bar"
            }
            className={
              showcaseCleanMode
                ? "lab-gold-cta lab-hud-key-btn group relative inline-flex min-h-11 min-w-11 items-center justify-center px-3 font-mono text-[11px] font-bold uppercase focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
                : "lab-bronze-pill lab-hud-key-btn group relative inline-flex min-h-11 min-w-11 items-center justify-center px-3 font-mono text-[11px] font-semibold uppercase hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
            }
          >
            <span>H</span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-full mt-2 hidden whitespace-nowrap rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-[10px] font-normal tracking-wider text-[var(--color-text)] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 lg:block"
            >
              {showcaseCleanMode ? "SHOW ADMIN BAR (H)" : "HIDE ADMIN BAR (H)"}
            </span>
          </button>
        </div>
      </div>

      <aside
        aria-label="Lab quick navigation rail"
        className="lab-rail-pill fixed left-4 top-1/2 z-50 hidden -translate-y-1/2 flex-col items-center gap-1 p-1.5 lg:flex"
      >
        {LEFT_RAIL_ITEMS.map((entry) => {
          const isActive =
            entry.kind === "home"
              ? activePanel === null
              : entry.kind === "panel"
                ? activePanel === entry.id
                : false;

          if (entry.kind === "link") {
            return (
              <Link
                key={entry.id}
                href={entry.href}
                className="group relative flex w-[64px] flex-col items-center justify-center gap-1 rounded-[10px] py-2 text-[var(--color-muted)] transition-all duration-150 hover:translate-x-0.5 hover:text-[#e2b870] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
              >
                <RailSvgIcon icon={entry.icon} />
                <span className="font-mono text-[9px] font-semibold uppercase tracking-wider">
                  {entry.label}
                </span>
              </Link>
            );
          }

          const sceneItem = findSceneItem(
            entry.kind === "home" ? null : entry.id
          );

          return (
            <button
              key={entry.id}
              ref={(el) => {
                if (navLinkRefs) {
                  navLinkRefs.current[entry.id] =
                    el as unknown as HTMLAnchorElement | null;
                }
              }}
              type="button"
              onClick={() => {
                if (entry.kind === "home") {
                  onSelectHome();
                } else {
                  onOpenPanel(entry.id);
                }
              }}
              onMouseEnter={(e) => {
                if (
                  onHoverPreview &&
                  sceneItem &&
                  window.matchMedia("(hover: hover)").matches
                ) {
                  onHoverPreview(
                    sceneItem,
                    e.currentTarget.getBoundingClientRect().top
                  );
                }
              }}
              onMouseLeave={() => onHoverPreview?.(null, null)}
              aria-current={isActive ? "page" : undefined}
              className={
                isActive
                  ? "group relative flex w-[64px] flex-col items-center justify-center gap-1 rounded-[10px] bg-[var(--color-surface)]/80 py-2 text-[#e2b870] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
                  : "group relative flex w-[64px] flex-col items-center justify-center gap-1 rounded-[10px] py-2 text-[var(--color-muted)] transition-all duration-150 hover:translate-x-0.5 hover:text-[#e2b870] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
              }
            >
              <RailSvgIcon icon={entry.icon} />
              <span className="font-mono text-[9px] font-semibold uppercase tracking-wider">
                {entry.label}
              </span>
              {isActive ? (
                <span
                  aria-hidden="true"
                  className="h-[2px] w-7 bg-[var(--color-accent)]"
                />
              ) : null}
            </button>
          );
        })}
      </aside>

      {activeSocialLinks.length > 0 ? (
        <nav
          aria-label={socialContent.navLabel}
          className="lab-rail-pill fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-1.5 overflow-visible p-1.5 lg:flex"
        >
          {activeSocialLinks.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.label}
              className={`group relative inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-transparent text-[var(--color-muted)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)] ${SOCIAL_BULGE_BASE_CLASS} ${SOCIAL_BRAND_HOVER_CLASS[item.platform]}`}
            >
              <SocialIcon platform={item.platform} branded />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-full top-1/2 mr-2.5 hidden -translate-y-1/2 whitespace-nowrap rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--color-text)] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 lg:block"
              >
                {item.label}
              </span>
            </a>
          ))}
        </nav>
      ) : null}

      {mobileMenuOpen ? (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 top-14 z-30 bg-black/55 lg:hidden"
          />
          <div
            ref={mobileSheetRef}
            id="lab-mobile-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Lab navigation menu"
            data-lenis-prevent
            className="lab-mobile-sheet fixed inset-x-0 top-14 z-40 max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain p-4 shadow-2xl lg:hidden"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
                NAVIGATION
              </span>
              <button
                ref={mobileCloseRef}
                type="button"
                aria-label="Close lab navigation menu"
                onClick={() => {
                  setMobileMenuOpen(false);
                  mobileTriggerRef?.current?.focus();
                }}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] font-mono text-[12px] font-semibold text-[var(--color-text)]"
              >
                CLOSE
              </button>
            </div>

            <nav aria-label="Lab mobile sections">
              <div className="grid grid-cols-2 gap-2">
                {NAV_SCENES.map((scene) => {
                  const isSelected =
                    scene.panel === null
                      ? activePanel === null
                      : activePanel === scene.panel;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        if (scene.panel === null) {
                          onSelectHome();
                        } else {
                          onOpenPanel(scene.panel);
                        }
                      }}
                      className={
                        isSelected
                          ? "flex min-h-11 items-center justify-between rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent)]"
                          : "flex min-h-11 items-center justify-between rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-text)]"
                      }
                    >
                      <span>{scene.label}</span>
                      <span className="text-[10px] text-[var(--color-muted)]">
                        {scene.number}
                      </span>
                    </button>
                  );
                })}
                <Link
                  href="/merch"
                  onClick={() => setMobileMenuOpen(false)}
                  className="col-span-2 flex min-h-11 items-center justify-between rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-text)]"
                >
                  <span>MERCH</span>
                  <span className="text-[10px] text-[var(--color-muted)]">
                    STORE
                  </span>
                </Link>
              </div>
            </nav>

            {activeSocialLinks.length > 0 ? (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 border-t border-[var(--color-border)] pt-3">
                {activeSocialLinks.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    className={`group relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] ${SOCIAL_BULGE_BASE_CLASS} ${SOCIAL_BRAND_HOVER_CLASS[item.platform]}`}
                  >
                    <SocialIcon platform={item.platform} branded />
                  </a>
                ))}
              </div>
            ) : null}

            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[var(--color-border)] pt-3">
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-11 items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text)]"
              >
                BACK TO ADMIN
              </Link>
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-11 items-center justify-center rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-accent)]"
              >
                LIVE SITE
              </Link>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
