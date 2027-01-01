import { siteContent } from "@/content/site";
import { PanelDetailList, valueOrTba } from "./PanelDetailList";
import { SlashDivider } from "./SlashDivider";

const HEADING = "font-display text-[26px] font-bold uppercase text-[var(--color-text)]";
const GLASS = "border border-[var(--color-border)] bg-[var(--color-surface-glass)] backdrop-blur-md";

export function AboutPanel() {
  return (
    <div className="space-y-8">
      <span className="inline-flex rounded-full bg-[var(--color-accent)] px-4 py-1.5 text-[13px] font-semibold text-[var(--color-accent-text)] shadow-[0_0_24px_rgba(65,105,225,0.5)]">
        {siteContent.about.openBadge}
      </span>

      <PanelDetailList rows={siteContent.about.sections} />
      <SlashDivider />

      <section className="space-y-4">
        <h3 className={HEADING}>{siteContent.about.pillarsHeading}</h3>
        <div className="grid gap-5 sm:grid-cols-2">
          {siteContent.about.pillars.map((pillar) => (
            <div
              key={pillar.code}
              className={`group relative overflow-hidden rounded-[24px] p-6 transition-transform duration-300 hover:[transform:perspective(800px)_rotateX(8deg)_translateY(-6px)] motion-reduce:hover:[transform:none] ${GLASS}`}
            >
              <span aria-hidden="true" className="absolute -right-10 -top-10 h-32 w-32 rounded-full border-[14px] border-[var(--color-accent)] opacity-25 transition-transform duration-500 group-hover:scale-150" />
              <p className="relative text-[19px] font-semibold text-[var(--color-text)]">{pillar.title}</p>
              <p className="relative mt-2 text-[14px] leading-relaxed text-[var(--color-muted)]">{pillar.description}</p>
            </div>
          ))}
        </div>
      </section>
      <SlashDivider />

      <section className="space-y-3">
        <h3 className={HEADING}>{siteContent.about.faqHeading}</h3>
        {siteContent.about.faqs.map((faq) => (
          <details key={faq.question} className={`group rounded-[18px] p-4 open:border-[var(--color-accent)] ${GLASS}`}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-semibold text-[var(--color-text)]">
              {faq.question}
              <span aria-hidden="true" className="text-[22px] text-[var(--color-accent)] transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="pt-3 text-[14px] text-[var(--color-muted)]">{valueOrTba(faq.answer)}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
