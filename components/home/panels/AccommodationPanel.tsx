import Link from "next/link";
import { siteContent } from "@/content/site";
import type { LiveAccommodationConfig } from "@/lib/admin-types";
import { PanelDetailList } from "./PanelDetailList";
import { SlashDivider } from "./SlashDivider";

export function AccommodationPanel({
  config = siteContent.accommodation,
}: {
  config?: LiveAccommodationConfig;
}) {
  return (
    <div className="space-y-6">
      <PanelDetailList rows={config.details} />

      <SlashDivider />

      <section className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
        <div className="space-y-1.5">
          <h3 className="text-[15px] font-semibold text-[var(--color-text)]">
            {config.formPlaceholderHeading}
          </h3>
          <p className="text-[14px] text-[var(--color-muted)]">
            {config.signInPrompt}
          </p>
        </div>
        <Link
          href="/accommodation"
          className="hud-btn-press inline-flex min-h-11"
        >
          <span className="hud-btn-clip inline-flex min-h-11 bg-[var(--color-accent)] px-4 py-2 font-mono text-[13px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)] items-center">
            {siteContent.home.accommodationLinkLabel} →
          </span>
        </Link>
      </section>
    </div>
  );
}
