"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface AuthErrorBannerProps {
  message: string;
  retryLabel: string;
  isConfigured: boolean;
}

export function AuthErrorBanner({
  message,
  retryLabel,
  isConfigured,
}: AuthErrorBannerProps) {
  const [busy, setBusy] = useState(false);

  async function handleRetry() {
    if (!isConfigured || busy) return;
    setBusy(true);
    try {
      const supabase = createClient();
      await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/`,
        },
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside
      role="alert"
      className="flex flex-col justify-between gap-4 rounded-[6px] border border-[var(--color-accent)] p-4 sm:flex-row sm:items-center"
    >
      <p className="text-[14px] text-[var(--color-text)]">{message}</p>
      {isConfigured ? (
        <button
          type="button"
          onClick={handleRetry}
          disabled={busy}
          className="rounded-[6px] bg-[var(--color-accent)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent-text)] disabled:opacity-60"
        >
          {retryLabel}
        </button>
      ) : null}
    </aside>
  );
}
