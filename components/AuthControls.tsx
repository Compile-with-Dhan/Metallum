"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearClientAuthMeCache } from "@/lib/auth-me-client";
import { createClient } from "@/lib/supabase/client";

interface AuthControlsProps {
  userEmail: string | null;
  isConfigured: boolean;
  signInLabel: string;
  signOutLabel: string;
  profileLabel: string;
  unavailableLabel: string;
  fullWidth?: boolean;
  hideProfileLink?: boolean;
  onAction?: () => void;
}

export function AuthControls({
  userEmail,
  isConfigured,
  signInLabel,
  signOutLabel,
  profileLabel,
  unavailableLabel,
  fullWidth = false,
  hideProfileLink = false,
  onAction,
}: AuthControlsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);

  async function handleSignIn() {
    if (!isConfigured || busy) return;
    setBusy(true);
    try {
      const next = pathname || "/profile";
      document.cookie = `metallum_auth_next=${encodeURIComponent(next)}; Path=/; Max-Age=600; SameSite=Lax`;
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        },
      });
      if (error) {
        router.push("/?authError=1");
      }
    } catch {
      router.push("/?authError=1");
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    if (!isConfigured || busy) return;
    setBusy(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      clearClientAuthMeCache();
      onAction?.();
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (userEmail) {
    return (
      <div
        className={
          fullWidth ? "flex flex-col gap-2" : "flex items-center gap-2"
        }
      >
        {!hideProfileLink ? (
        <Link
            href="/profile"
            onClick={onAction}
            className={
              fullWidth
                ? "btn-3d-secondary block w-full rounded-full px-4 py-2.5 text-center text-[12px] font-bold uppercase tracking-wider text-[var(--color-text)]"
                : "btn-3d-secondary inline-flex min-h-10 items-center whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--color-text)] xl:px-3.5 xl:text-[12px]"
            }
          >
            {profileLabel}
          </Link>
        ) : null}
        <button
          type="button"
          onClick={handleSignOut}
          disabled={busy}
          className={
            fullWidth
              ? "btn-3d-secondary min-h-11 w-full rounded-full px-4 py-2 text-[12px] font-bold uppercase tracking-wider text-[var(--color-text)] disabled:opacity-60"
              : "btn-3d-secondary min-h-10 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--color-text)] disabled:opacity-60 xl:px-3.5 xl:text-[12px]"
          }
        >
          {signOutLabel}
        </button>
      </div>
    );
  }

  if (!isConfigured) {
    return (
      <span className="font-mono text-[12px] text-[var(--color-muted)]">
        {unavailableLabel}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={handleSignIn}
      disabled={busy}
      className={
        fullWidth
          ? "glass-pill-solid min-h-11 w-full px-5 py-2 text-[12px] font-bold uppercase tracking-[0.08em] disabled:opacity-60"
          : "glass-pill-solid min-h-10 whitespace-nowrap px-4 py-1.5 text-[12px] font-bold uppercase tracking-[0.08em] disabled:opacity-60"
      }
    >
      {signInLabel}
    </button>
  );
}
