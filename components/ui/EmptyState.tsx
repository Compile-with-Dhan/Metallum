import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-start gap-2 rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-bg)]/70 p-6 text-left",
        className
      )}
    >
      <p className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-text)]">
        {title}
      </p>
      {description ? (
        <p className="text-[14px] text-[var(--color-muted)]">{description}</p>
      ) : null}
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}
