import { siteContent } from "@/content/site";
import { PanelDetailList, valueOrTba } from "./PanelDetailList";
import { SlashDivider } from "./SlashDivider";

export function AboutPanel() {
  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center border border-[var(--color-accent)] bg-[var(--color-bg)] px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
          {siteContent.about.openBadge}
        </span>
      </div>

      <PanelDetailList rows={siteContent.about.sections} />

      <SlashDivider />

      <section className="space-y-3">
        <h3 className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
          {siteContent.about.pillarsHeading}
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {siteContent.about.pillars.map((pillar) => (
            <div
              key={pillar.code}
              className="space-y-1.5 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[14px] font-semibold text-[var(--color-text)]">
                  {pillar.title}
                </p>
                <span
                  aria-hidden="true"
                  className="font-mono text-[11px] text-[var(--color-accent)]"
                >
                  {pillar.code}
                </span>
              </div>
              <p className="text-[13px] leading-snug text-[var(--color-muted)]">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <SlashDivider />

      <section className="space-y-3">
        <h3 className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
          {siteContent.about.faqHeading}
        </h3>
        <div className="divide-y divide-[var(--color-border)] rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)]">
          {siteContent.about.faqs.map((faq) => (
            <div key={faq.question} className="space-y-1 p-4">
              <p className="text-[14px] font-semibold text-[var(--color-text)]">
                {faq.question}
              </p>
              <p className="text-[14px] text-[var(--color-muted)]">
                {valueOrTba(faq.answer)}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
