"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface GoogleSignInButtonProps {
  label: string;
  nextPath?: string;
  variant?: "default" | "stage";
}

export function GoogleSignInButton({
  label,
  nextPath,
  variant = "default",
}: GoogleSignInButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    if (busy) return;
    setBusy(true);
    try {
      const target = nextPath ?? pathname ?? "/profile";
      document.cookie = `metallum_auth_next=${encodeURIComponent(target)}; Path=/; Max-Age=600; SameSite=Lax`;
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(target)}`,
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

  if (variant === "stage") {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        className="hud-btn-press inline-flex min-h-11 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
      >
        <span className="hud-btn-clip inline-flex min-h-11 items-center bg-[var(--color-accent)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
          {label}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      className="btn-3d-primary min-h-11 rounded-[6px] bg-[var(--color-accent)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent-text)] disabled:opacity-60"
    >
      {label}
    </button>
  );
}
