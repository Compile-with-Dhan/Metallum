"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { NavItem } from "@/content/site";
import {
  fetchClientAuthMe,
  subscribeClientAuthChange,
  type ClientAuthMeState,
} from "@/lib/auth-me-client";
import { AuthControls } from "./AuthControls";
import { MobileNav } from "./MobileNav";
import { NotificationBell } from "./workspace/NotificationBell";

interface HeaderUserControlsProps {
  navItems: NavItem[];
  supabaseConfigured: boolean;
  signInLabel: string;
  compactSignInLabel: string;
  signOutLabel: string;
  profileLabel: string;
  workspaceLabel: string;
  authUnavailableLabel: string;
  openMenuLabel: string;
  closeMenuLabel: string;
}

export function HeaderUserControls({
  navItems,
  supabaseConfigured,
  signInLabel,
  compactSignInLabel,
  signOutLabel,
  profileLabel,
  workspaceLabel,
  authUnavailableLabel,
  openMenuLabel,
  closeMenuLabel,
}: HeaderUserControlsProps) {
  const [authMe, setAuthMe] = useState<ClientAuthMeState | null>(null);
  const [authNowMs, setAuthNowMs] = useState(0);

  useEffect(() => {
    if (!supabaseConfigured) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    void fetchClientAuthMe(controller.signal).then((resolved) => {
      if (!active || controller.signal.aborted) {
        return;
      }
      setAuthMe(resolved);
      setAuthNowMs(Date.now());
    });

    const unsubscribe = subscribeClientAuthChange(() => {
      void fetchClientAuthMe().then((resolved) => {
        if (!active) {
          return;
        }
        setAuthMe(resolved);
        setAuthNowMs(Date.now());
      });
    });

    return () => {
      active = false;
      controller.abort();
      unsubscribe();
    };
  }, [supabaseConfigured]);

  const userEmail = authMe?.signedIn
    ? (authMe.email ?? profileLabel)
    : null;
  const hasWorkspace = Boolean(authMe?.hasWorkspace);

  return (
    <div className="flex min-h-11 shrink-0 items-center gap-1.5 sm:gap-2">
      {hasWorkspace ? (
        <NotificationBell
          initialUnreadCount={authMe?.unreadNotifications ?? 0}
          initialItems={[]}
          initialNowMs={authNowMs}
        />
      ) : null}

      <div className="hidden min-h-10 items-center gap-1.5 lg:flex xl:gap-2">
        {hasWorkspace ? (
          <Link
            href="/workspace"
            className="btn-3d-secondary inline-flex min-h-10 items-center whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--color-accent)] xl:px-3.5 xl:text-[12px]"
          >
            {workspaceLabel}
          </Link>
        ) : null}
        <AuthControls
          userEmail={userEmail}
          isConfigured={supabaseConfigured}
          signInLabel={compactSignInLabel}
          signOutLabel={signOutLabel}
          profileLabel={profileLabel}
          unavailableLabel={authUnavailableLabel}
        />
      </div>

      <MobileNav
        navItems={navItems}
        userEmail={userEmail}
        supabaseConfigured={supabaseConfigured}
        signInLabel={signInLabel}
        signOutLabel={signOutLabel}
        profileLabel={profileLabel}
        authUnavailableLabel={authUnavailableLabel}
        openMenuLabel={openMenuLabel}
        closeMenuLabel={closeMenuLabel}
        workspaceHref={hasWorkspace ? "/workspace" : undefined}
        workspaceLabel={hasWorkspace ? workspaceLabel : undefined}
      />
    </div>
  );
}
