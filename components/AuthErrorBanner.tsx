"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface AuthErrorBannerProps {
  message: string;
  retryLabel: string;
  hint: string;
  isConfigured: boolean;
}

export function AuthErrorBanner({
  message,
  retryLabel,
  hint,
  isConfigured,
}: AuthErrorBannerProps) {
  const [busy, setBusy] = useState(false);

  async function handleRetry() {
    if (!isConfigured || busy) return;
    setBusy(true);
    try {
      document.cookie = "metallum_auth_next=%2F; Path=/; Max-Age=600; SameSite=Lax";
      const supabase = createClient();
      await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside
      role="alert"
      className="flex flex-col justify-between gap-4 rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-surface)] p-4 sm:flex-row sm:items-center"
    >
      <div className="space-y-1">
        <p className="text-[14px] font-semibold text-[var(--color-text)]">
          {message}
        </p>
        <p className="text-[14px] text-[var(--color-muted)]">{hint}</p>
      </div>
      {isConfigured ? (
        <button
          type="button"
          onClick={handleRetry}
          disabled={busy}
          className="min-h-11 shrink-0 rounded-[6px] bg-[var(--color-accent)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent-text)] disabled:opacity-60"
        >
          {retryLabel}
        </button>
      ) : null}
    </aside>
  );
}
