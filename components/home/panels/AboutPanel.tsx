import { siteContent } from "@/content/site";
import { PanelDetailList, valueOrTba } from "./PanelDetailList";
import { SlashDivider } from "./SlashDivider";

export function AboutPanel() {
  return (
    <div className="space-y-6">
      <PanelDetailList rows={siteContent.about.sections} />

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
