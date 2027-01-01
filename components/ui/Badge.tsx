import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant =
  | "default"
  | "accent"
  | "success"
  | "warning"
  | "danger"
  | "outline";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  default:
    "border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)]",
  accent:
    "border border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-text)]",
  success:
    "border border-[var(--badge-success-border)] bg-[var(--badge-success-bg)] text-[var(--badge-success-fg)]",
  warning:
    "border border-[var(--badge-warning-border)] bg-[var(--badge-warning-bg)] text-[var(--badge-warning-fg)]",
  danger:
    "border border-[var(--color-accent)] bg-[var(--color-bg)] text-[var(--color-accent)]",
  outline:
    "border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-muted)]",
};

export interface BadgeProps extends ComponentProps<"span"> {
  variant?: BadgeVariant;
}

export function Badge({
  variant = "default",
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
        BADGE_CLASSES[variant],
        className
      )}
      {...props}
    />
  );
}
