"use client";

import Link from "next/link";
import { siteContent } from "@/content/site";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="relative z-20 mx-auto w-full max-w-[1100px] flex-1 px-4 pb-10 pt-20 outline-none md:pb-16 md:pt-24"
    >
      <section className="max-w-[560px] space-y-4">
        <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)] md:text-[40px]">
          {siteContent.errors.errorTitle}
        </h1>
        <p className="text-[16px] text-[var(--color-muted)]">
          {siteContent.errors.errorText}
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="min-h-11 rounded-[6px] bg-[var(--color-accent)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent-text)]"
          >
            {siteContent.errors.retryActionLabel}
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)]"
          >
            {siteContent.errors.backHomeLabel}
          </Link>
        </div>
      </section>
    </main>
  );
}
