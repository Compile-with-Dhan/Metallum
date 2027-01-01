import { cn } from "@/lib/cn";

export interface MarqueeItem {
  code: string;
  label: string;
}

interface MarqueeStripProps {
  items: MarqueeItem[];
  reverse?: boolean;
  className?: string;
}

export function MarqueeStrip({
  items,
  reverse = false,
  className,
}: MarqueeStripProps) {
  if (items.length === 0) {
    return null;
  }

  const duplicated = [...items, ...items];

  return (
    <div className={cn("marquee-mask w-full py-1", className)}>
      <div
        className={cn(
          "marquee-track",
          reverse ? "marquee-track-rev" : undefined
        )}
      >
        {duplicated.map((item, idx) => (
          <div
            key={`${item.code}-${item.label}-${idx}`}
            aria-hidden={idx >= items.length ? true : undefined}
            className="glass-chip flex shrink-0 items-center gap-3 whitespace-nowrap rounded-2xl px-4 py-2.5 text-[14px] font-semibold text-[var(--color-text)]"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-accent)]/15 font-mono text-[11px] font-semibold text-[var(--color-accent)]">
              {item.code}
            </span>
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
