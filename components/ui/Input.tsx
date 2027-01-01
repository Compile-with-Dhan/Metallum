import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const FIELD_BASE =
  "w-full min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5 text-[14px] text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus-visible:border-[var(--color-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--color-accent)] aria-[invalid=true]:border-[var(--color-accent)] disabled:cursor-not-allowed disabled:opacity-55";

export function Label({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      className={cn(
        "block font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-text)]",
        className
      )}
      {...props}
    />
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(FIELD_BASE, "min-h-11", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(FIELD_BASE, "min-h-[96px] resize-y", className)}
      {...props}
    />
  );
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return (
    <select
      className={cn(FIELD_BASE, "min-h-11 font-mono text-[13px]", className)}
      {...props}
    />
  );
}
