"use client";

import { useEffect, useState } from "react";

interface CopyEventLinkButtonProps {
  label: string;
  copiedLabel: string;
}

export function CopyEventLinkButton({
  label,
  copiedLabel,
}: CopyEventLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex min-h-11 items-center gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[14px] font-semibold text-[var(--color-text)] hover:-translate-y-0.5 hover:border-[var(--color-text)] hover:bg-[var(--color-surface)]"
      >
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
        <span>{copied ? copiedLabel : label}</span>
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? copiedLabel : ""}
      </span>
    </div>
  );
}
