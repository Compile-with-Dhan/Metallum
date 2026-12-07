import { siteContent } from "@/content/site";

export function HudFrame() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-2 z-10 sm:inset-4"
    >
      <div className="relative h-full w-full">
        <span className="absolute left-0 top-0 h-4 w-4 border-l border-t border-[var(--color-muted)]/60 sm:h-6 sm:w-6" />
        <span className="absolute right-0 top-0 h-4 w-4 border-r border-t border-[var(--color-muted)]/60 sm:h-6 sm:w-6" />
        <span className="absolute bottom-0 left-0 h-4 w-4 border-b border-l border-[var(--color-muted)]/60 sm:h-6 sm:w-6" />
        <span className="absolute bottom-0 right-0 h-4 w-4 border-b border-r border-[var(--color-muted)]/60 sm:h-6 sm:w-6" />

        <p className="hidden text-center font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-muted)] md:block">
          {siteContent.stage.hudStatus}
        </p>

        <p className="absolute bottom-2 left-3 font-mono text-[11px] text-[var(--color-muted)] sm:bottom-3 sm:left-4">
          {siteContent.stage.hudVersion}
        </p>
      </div>
    </div>
  );
}
