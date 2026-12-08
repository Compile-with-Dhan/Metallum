"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/content/site";
import { AuthControls } from "./AuthControls";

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
  const panelRef = useRef<HTMLDivElement | null>(null);

  const isStageRoute =
    (pathname === "/" && hasStageOnHome) ||
    ((pathname === "/admin-login" || pathname === "/lab") && isAdmin);

  useEffect(() => {
    if (!open) return;

    const firstFocusable = panelRef.current?.querySelector<HTMLElement>(
      "a, button:not(:disabled)"
    );
    firstFocusable?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  if (isStageRoute) {
    if (showFullNav && supabaseConfigured) {
      return (
        <div className="lg:hidden">
          <AuthControls
            userEmail={userEmail}
            isConfigured={supabaseConfigured}
            signInLabel={signInLabel}
            signOutLabel={signOutLabel}
            profileLabel={profileLabel}
            unavailableLabel={authUnavailableLabel}
          />
        </div>
      );
    }
    return null;
  }

  return (
    <div className="lg:hidden">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="mobile-navigation"
        aria-label={open ? closeMenuLabel : openMenuLabel}
        className="inline-flex h-11 w-11 items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)]"
      >
        {open ? (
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
        ) : (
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
        )}
      </button>

      {open ? (
        <div
          ref={panelRef}
          id="mobile-navigation"
          className="absolute inset-x-0 top-full z-20 border-b border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-4"
        >
          {showFullNav ? (
            <nav aria-label="Mobile navigation">
              <ul className="flex flex-col gap-2">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="block rounded-[6px] px-3 py-2 text-[16px] font-normal text-[var(--color-text)] hover:bg-[var(--color-border)]/40"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}

          <div
            className={
              showFullNav
                ? "mt-4 flex flex-col gap-2 border-t border-[var(--color-border)] pt-4"
                : "flex flex-col gap-2"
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
                  className="w-full rounded-[6px] border border-[var(--color-border)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)]"
                >
                  {adminSignOutLabel}
                </button>
              </form>
            ) : (
              <Link
                href="/admin-login"
                onClick={() => setOpen(false)}
                className="block w-full rounded-[6px] border border-[var(--color-border)] px-4 py-2 text-center text-[14px] font-semibold text-[var(--color-text)]"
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
