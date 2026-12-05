"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface AuthControlsProps {
  userEmail: string | null;
  isConfigured: boolean;
  signInLabel: string;
  signOutLabel: string;
  profileLabel: string;
  unavailableLabel: string;
  fullWidth?: boolean;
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
  onAction,
}: AuthControlsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);

  async function handleSignIn() {
    if (!isConfigured || busy) return;
    setBusy(true);
    try {
      const next = pathname || "/";
      document.cookie = `metallum_auth_next=${encodeURIComponent(next)}; Path=/; Max-Age=600; SameSite=Lax`;
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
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
        <Link
          href="/profile"
          onClick={onAction}
          className={
            fullWidth
              ? "block w-full rounded-[6px] border border-[var(--color-border)] px-4 py-2 text-center text-[14px] font-semibold text-[var(--color-text)] hover:border-[var(--color-text)] hover:bg-[var(--color-surface)]"
              : "inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] px-3 py-2 text-[14px] font-semibold text-[var(--color-text)] hover:-translate-y-0.5 hover:border-[var(--color-text)] hover:bg-[var(--color-surface)]"
          }
        >
          {profileLabel}
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={busy}
          className={
            fullWidth
              ? "min-h-11 w-full rounded-[6px] border border-[var(--color-border)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)] hover:border-[var(--color-text)] hover:bg-[var(--color-surface)] disabled:opacity-60"
              : "min-h-11 rounded-[6px] border border-[var(--color-border)] px-3 py-2 text-[14px] font-semibold text-[var(--color-text)] hover:-translate-y-0.5 hover:border-[var(--color-text)] hover:bg-[var(--color-surface)] disabled:opacity-60"
          }
        >
          {signOutLabel}
        </button>
      </div>
    );
  }

  if (!isConfigured) {
    return (
      <button
        type="button"
        disabled
        title={unavailableLabel}
        className={
          fullWidth
            ? "w-full cursor-not-allowed rounded-[6px] border border-[var(--color-border)] px-4 py-2 text-[14px] font-semibold text-[var(--color-muted)]"
            : "cursor-not-allowed rounded-[6px] border border-[var(--color-border)] px-4 py-2 text-[14px] font-semibold text-[var(--color-muted)]"
        }
      >
        {signInLabel}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleSignIn}
      disabled={busy}
      className={
        fullWidth
          ? "min-h-11 w-full rounded-[6px] bg-[var(--color-accent)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent-text)] hover:opacity-90 disabled:opacity-60"
          : "min-h-11 rounded-[6px] bg-[var(--color-accent)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent-text)] hover:-translate-y-0.5 hover:opacity-90 disabled:opacity-60"
      }
    >
      {signInLabel}
    </button>
  );
}
