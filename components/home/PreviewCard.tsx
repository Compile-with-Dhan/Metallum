"use client";

import type { NavSceneItem } from "@/lib/scenes";

interface PreviewCardProps {
  item: NavSceneItem | null;
  summary: string;
  topOffset: number | null;
}

export function PreviewCard({ item, summary, topOffset }: PreviewCardProps) {
  if (!item) return null;

  return (
    <div
      aria-hidden="true"
      style={topOffset !== null ? { top: `${topOffset}px` } : undefined}
      className="pointer-events-none fixed left-[228px] z-30 hidden w-[280px] -translate-y-1/2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 transition-opacity duration-150 lg:block"
    >
      <p className="font-mono text-[11px] font-semibold tracking-wider text-[var(--color-accent)]">
        {item.number} / {item.label}
      </p>
      <p className="mt-2 line-clamp-3 text-[13px] leading-snug text-[var(--color-muted)]">
        {summary}
      </p>
      <p className="mt-3 font-mono text-[12px] font-semibold text-[var(--color-text)]">
        Open →
      </p>
    </div>
  );
}
