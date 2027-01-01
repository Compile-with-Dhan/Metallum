"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/content/site";
import { trapFocusOnTab } from "@/lib/focus-trap";
import { AuthControls } from "./AuthControls";

interface MobileNavProps {
  navItems: NavItem[];
  userEmail: string | null;
  supabaseConfigured: boolean;
  signInLabel: string;
  signOutLabel: string;
  profileLabel: string;
  authUnavailableLabel: string;
  openMenuLabel: string;
  closeMenuLabel: string;
  workspaceHref?: string;
  workspaceLabel?: string;
}

export function MobileNav({
  navItems,
  userEmail,
  supabaseConfigured,
  signInLabel,
  signOutLabel,
  profileLabel,
  authUnavailableLabel,
  openMenuLabel,
  closeMenuLabel,
  workspaceHref,
  workspaceLabel,
}: MobileNavProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const rafId = window.requestAnimationFrame(() => {
      closeRef.current?.focus();
    });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      trapFocusOnTab(drawerRef.current, event);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleKeyDown);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="mobile-navigation"
        aria-label={openMenuLabel}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface-solid)] text-[var(--color-text)] hover:border-[var(--color-border-strong)]"
      >
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
        >
          <path d="M3 5.5h14M3 10h14M3 14.5h14" strokeLinecap="round" />
        </svg>
      </button>

      {open ? (
        <div
          ref={drawerRef}
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          data-lenis-prevent
          className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col justify-between overflow-y-auto overscroll-contain bg-[var(--color-bg)] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="inline-flex items-center"
            >
              <Image
                src="/images/metallum-2027-logo.webp"
                alt="Metallum 2027"
                width={691}
                height={216}
                unoptimized
                className="stage-wordmark-logo h-auto w-[148px] select-none object-contain"
              />
            </Link>
            <button
              ref={closeRef}
              type="button"
              onClick={() => {
                setOpen(false);
                triggerRef.current?.focus();
              }}
              aria-label={closeMenuLabel}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)]"
            >
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <nav aria-label="Mobile navigation" className="my-8">
            <ul className="flex flex-col gap-2">
              {navItems.map((item, idx) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={
                        isActive
                          ? "flex min-h-12 items-center gap-3 rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-4 py-3 font-display text-[22px] font-black uppercase tracking-[-0.02em] text-[var(--color-accent)]"
                          : "flex min-h-12 items-center gap-3 rounded-2xl border border-transparent px-4 py-3 font-display text-[22px] font-bold uppercase tracking-[-0.02em] text-[var(--color-text)] hover:border-[var(--color-border)] hover:bg-[var(--color-surface)]"
                      }
                    >
                      <span className="font-mono text-[11px] font-semibold text-[var(--color-muted)]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="mt-auto flex flex-col gap-3 border-t border-[var(--color-border)] pt-5">
            {workspaceHref && workspaceLabel ? (
              <Link
                href={workspaceHref}
                onClick={() => setOpen(false)}
                className="btn-3d-secondary block w-full rounded-full px-4 py-2.5 text-center text-[13px] font-bold uppercase tracking-wider text-[var(--color-accent)]"
              >
                {workspaceLabel}
              </Link>
            ) : null}
            <AuthControls
              userEmail={userEmail}
              isConfigured={supabaseConfigured}
              signInLabel={signInLabel}
              signOutLabel={signOutLabel}
              profileLabel={profileLabel}
              unavailableLabel={authUnavailableLabel}
              fullWidth
              onAction={() => setOpen(false)}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
