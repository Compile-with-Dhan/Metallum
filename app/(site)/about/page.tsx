import type { Metadata } from "next";
import { siteContent } from "@/content/site";

export const metadata: Metadata = {
  title: siteContent.about.heading,
  description: siteContent.about.intro,
};

export default function AboutPage() {
  return (
    <div className="w-full min-w-0 max-w-[780px] space-y-10 md:space-y-16">
      <header className="glass-panel space-y-4 rounded-3xl p-6 sm:p-8">
        <span className="inline-flex items-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-accent)]/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
          {siteContent.about.openBadge}
        </span>
        <h1 className="editorial-heading text-[clamp(2.4rem,5.5vw,3.75rem)]">
          {siteContent.about.heading}
          <span className="text-[var(--color-accent)]">.</span>
        </h1>
        <span aria-hidden="true" className="editorial-bar block" />
        <p className="text-[16px] text-[var(--color-muted)]">
          {siteContent.about.intro}
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="editorial-eyebrow">
          {siteContent.about.pillarsHeading}
        </h2>
        <div className="grid-focus grid gap-4 sm:grid-cols-2">
          {siteContent.about.pillars.map((pillar) => (
            <div
              key={pillar.code}
              className="glass-panel glass-panel-hover space-y-2 rounded-2xl p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-[20px] font-bold text-[var(--color-text)]">
                  {pillar.title}
                </h3>
                <span aria-hidden="true" className="section-index">
                  {pillar.code}
                </span>
              </div>
              <p className="text-[14px] text-[var(--color-muted)]">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="space-y-4">
        {siteContent.about.sections.map((section, index) => (
          <section
            key={section.label}
            className="glass-panel space-y-2 rounded-2xl p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-[20px] font-bold text-[var(--color-text)]">
                {section.label}
              </h2>
              <span aria-hidden="true" className="section-index">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <p className="text-[16px] text-[var(--color-muted)]">
              {section.value}
            </p>
          </section>
        ))}
      </div>

      <section className="glass-panel space-y-4 rounded-3xl p-5 sm:p-7">
        <h2 className="font-display text-[22px] font-bold uppercase tracking-[-0.01em] text-[var(--color-text)]">
          {siteContent.about.faqHeading}
        </h2>
        <div className="space-y-3">
          {siteContent.about.faqs.map((faq) => (
            <div
              key={faq.question}
              className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)]/60 p-4"
            >
              <p className="text-[16px] font-semibold text-[var(--color-text)]">
                {faq.question}
              </p>
              <p className="mt-1 text-[14px] text-[var(--color-muted)]">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
