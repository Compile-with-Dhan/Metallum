import { siteContent } from "@/content/site";
import { PanelDetailList } from "./PanelDetailList";
import { SlashDivider } from "./SlashDivider";

export function AccommodationPanel() {
  return (
    <div className="space-y-6">
      <PanelDetailList rows={siteContent.accommodation.details} />

      <SlashDivider />

      <section className="space-y-1.5 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
        <h3 className="text-[15px] font-semibold text-[var(--color-text)]">
          {siteContent.accommodation.formPlaceholderHeading}
        </h3>
        <p className="text-[14px] text-[var(--color-muted)]">
          {siteContent.accommodation.formPlaceholderText}
        </p>
      </section>
    </div>
  );
}
