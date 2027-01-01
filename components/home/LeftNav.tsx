"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import { trapFocusOnTab } from "@/lib/focus-trap";
import { NAV_SCENES, type NavSceneItem, type PanelId, type SceneId } from "@/lib/scenes";

interface LeftNavProps {
  activePanel: PanelId | null;
  onSelect: (item: NavSceneItem) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  children?: ReactNode;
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
      aria-label="Menu"
      className="hud-btn-press inline-flex min-h-[44px] min-w-[44px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6C8CFF]"
    >
      <span className="hud-btn-clip inline-flex min-h-[44px] bg-[linear-gradient(135deg,#C0C5CC_0%,#3a4049_35%,#20242b_65%,#4169E1_100%)] p-[1px] hover:bg-none hover:bg-[var(--color-accent)]">
        <span className="hud-btn-clip inline-flex min-h-[42px] items-center gap-2 bg-[var(--color-surface)] px-3.5 py-2 font-mono text-[12px] font-semibold text-[var(--color-text)]">
          <span className="hidden text-[var(--color-accent)] sm:inline">MENU</span>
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

export function LeftNav({ activePanel, onSelect, open: mobileOpen, onOpenChange: setMobileOpen, triggerRef, children }: LeftNavProps) {
  const mobileDrawerRef = useRef<HTMLDivElement | null>(null);
  const mobileCloseRef = useRef<HTMLButtonElement | null>(null);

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

  const activeSceneId: SceneId = activePanel ?? "home";

  return (
    <>
      {mobileOpen ? (
        <div
          ref={mobileDrawerRef}
          id="stage-mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Stage navigation menu"
          data-lenis-prevent
          className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col justify-between overflow-y-auto overscroll-contain bg-[var(--color-bg)] bg-[radial-gradient(90%_50%_at_100%_100%,rgba(65,105,225,0.18),transparent)] px-4 sm:px-[max(2rem,calc((100vw-48rem)/2))] pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]"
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
              className="hud-btn-press inline-flex min-h-[44px] min-w-[44px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6C8CFF]"
            >
              <span className="hud-btn-clip inline-flex min-h-[44px] bg-[linear-gradient(135deg,#C0C5CC_0%,#3a4049_35%,#20242b_65%,#4169E1_100%)] p-[1px] hover:bg-none hover:bg-[var(--color-accent)]">
                <span className="hud-btn-clip inline-flex min-h-[42px] items-center bg-[var(--color-surface)] px-4 py-2 font-mono text-[12px] font-semibold text-[var(--color-text)]">
                  CLOSE
                </span>
              </span>
            </button>
          </div>

          <nav aria-label="Mobile stage links" className="my-6">
            <ul className="grid gap-6 sm:grid-cols-1 sm:gap-x-8">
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

          <div className="flex flex-col items-start gap-4 border-t border-[var(--color-border)] pt-4">{children}</div>
        </div>
      ) : null}
    </>
  );
}
