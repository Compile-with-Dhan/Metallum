"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/content/site";
import { AuthControls } from "./AuthControls";
import { MetallumLogo } from "./MetallumLogo";

interface MobileNavProps {
  navItems: NavItem[];
  hasStageOnHome: boolean;
  showFullNav: boolean;
  isAdmin: boolean;
  userEmail: string | null;
  supabaseConfigured: boolean;
  signInLabel: string;
  signOutLabel: string;
  profileLabel: string;
  authUnavailableLabel: string;
  adminLoginLabel: string;
  adminSignOutLabel: string;
  openMenuLabel: string;
  closeMenuLabel: string;
  adminSignOutAction: () => Promise<void>;
}

export function MobileNav({
  navItems,
  hasStageOnHome,
  showFullNav,
  isAdmin,
  userEmail,
  supabaseConfigured,
  signInLabel,
  signOutLabel,
  profileLabel,
  authUnavailableLabel,
  adminLoginLabel,
  adminSignOutLabel,
  openMenuLabel,
  closeMenuLabel,
  adminSignOutAction,
}: MobileNavProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  const isStageRoute =
    (pathname === "/" && hasStageOnHome) ||
    ((pathname === "/admin-login" || pathname === "/lab") && isAdmin);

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
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleKeyDown);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [open]);

  if (isStageRoute) {
    return null;
  }

  return (
    <div className="lg:hidden">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="mobile-navigation"
        aria-label={openMenuLabel}
        className="inline-flex h-11 w-11 items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)]"
      >
        <svg
          aria-hidden="true"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
        >
          <path d="M3 5h14M3 10h14M3 15h14" strokeLinecap="round" />
        </svg>
      </button>

      {open ? (
        <div
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          data-lenis-prevent
          className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col justify-between overflow-y-auto overscroll-contain bg-[var(--color-bg)] px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-2 font-display text-[22px] font-bold uppercase tracking-wide text-[var(--color-text)]"
            >
              <MetallumLogo className="h-6 w-6 shrink-0" />
              <span>Metallum</span>
            </Link>
            <button
              ref={closeRef}
              type="button"
              onClick={() => {
                setOpen(false);
                triggerRef.current?.focus();
              }}
              aria-label={closeMenuLabel}
              className="inline-flex h-11 w-11 items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)]"
            >
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
              >
                <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          {showFullNav ? (
            <nav aria-label="Mobile navigation" className="my-6">
              <ul className="flex flex-col gap-2">
                {navItems.map((item) => {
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
                            ? "block min-h-11 rounded-[6px] bg-[var(--color-surface)] px-3 py-2.5 font-mono text-[15px] font-semibold text-[var(--color-accent)]"
                            : "block min-h-11 rounded-[6px] px-3 py-2.5 font-mono text-[15px] font-normal text-[var(--color-text)] hover:bg-[var(--color-surface)]"
                        }
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          ) : null}

          <div
            className={
              showFullNav
                ? "mt-auto flex flex-col gap-3 border-t border-[var(--color-border)] pt-4"
                : "mt-auto flex flex-col gap-3"
            }
          >
            {showFullNav ? (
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
            ) : null}

            {isAdmin ? (
              <form action={adminSignOutAction}>
                <button
                  type="submit"
                  className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)]"
                >
                  {adminSignOutLabel}
                </button>
              </form>
            ) : (
              <Link
                href="/admin-login"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-11 w-full items-center justify-center rounded-[6px] border border-[var(--color-border)] px-4 py-2 text-center text-[14px] font-semibold text-[var(--color-text)]"
              >
                {adminLoginLabel}
              </Link>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
