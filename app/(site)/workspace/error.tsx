"use client";

import Link from "next/link";

export default function WorkspaceError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="mx-auto w-full max-w-[600px] space-y-4 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-surface)] p-5 sm:p-6">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
        WORKSPACE // TEMPORARY INTERRUPTION
      </p>
      <h1 className="font-display text-[28px] font-bold uppercase leading-tight text-[var(--color-text)] sm:text-[34px]">
        Unable to load Team Workspace
      </h1>
      <p className="text-[14px] leading-relaxed text-[var(--color-muted)]">
        A temporary network or server interruption prevented the workspace from
        loading. Your active timer and saved work are safe on the server.
      </p>
      <div className="flex flex-wrap gap-3 pt-1">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex min-h-11 items-center rounded-[6px] bg-[var(--color-accent)] px-4 py-2 font-mono text-[13px] font-semibold uppercase tracking-wide text-[var(--color-accent-text)]"
        >
          Retry
        </button>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 font-mono text-[13px] font-semibold uppercase tracking-wide text-[var(--color-text)] hover:border-[var(--color-accent)]"
        >
          Back to Home
        </Link>
      </div>
    </section>
  );
}
