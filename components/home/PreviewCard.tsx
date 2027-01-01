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
      className="hud-card-clip pointer-events-none fixed left-[228px] z-40 hidden w-[280px] -translate-y-1/2 drop-shadow-[0_8px_24px_rgba(65,105,225,0.25)] bg-[linear-gradient(135deg,#C0C5CC_0%,#3a4049_35%,#20242b_65%,#4169E1_100%)] p-[1px] transition-opacity duration-150 lg:block"
    >
      <div className="hud-card-clip bg-[var(--color-surface)] p-4 shadow-[inset_0_1px_0_var(--color-specular)] lg:bg-[var(--color-surface-glass)] lg:backdrop-blur-md">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[11px] font-semibold tracking-wider text-[var(--color-accent)]">
            {item.number} / {item.label}
          </p>
          <span className="font-mono text-[10px] font-semibold tracking-wider text-[var(--color-muted)]">
            {item.tag}
          </span>
        </div>
        <p className="mt-2 line-clamp-3 text-[13px] leading-snug text-[var(--color-muted)]">
          {summary}
        </p>
        <p className="mt-3 font-mono text-[12px] font-semibold text-[var(--color-text)]">
          Open →
        </p>
      </div>
    </div>
  );
}
