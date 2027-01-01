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
    <div className="flex min-h-11 shrink-0 items-center gap-2">
      {hasWorkspace ? (
        <NotificationBell
          initialUnreadCount={authMe?.unreadNotifications ?? 0}
          initialItems={[]}
          initialNowMs={authNowMs}
        />
      ) : null}

      <div className="hidden min-h-11 items-center gap-2 lg:flex">
        {hasWorkspace ? (
          <Link
            href="/workspace"
            className="btn-3d-secondary inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[14px] font-semibold text-[var(--color-accent)]"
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
