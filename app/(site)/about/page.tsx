import type { Metadata } from "next";
import { siteContent } from "@/content/site";

export const metadata: Metadata = {
  title: siteContent.about.heading,
  description: siteContent.about.intro,
};

export default function AboutPage() {
  return (
    <div className="w-full min-w-0 max-w-[780px] space-y-10 md:space-y-16">
      <header className="card-3d space-y-3 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-4 sm:p-6">
        <span className="inline-flex items-center border border-[var(--color-accent)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
          {siteContent.about.openBadge}
        </span>
        <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)] md:text-[40px]">
          {siteContent.about.heading}
        </h1>
        <p className="text-[16px] text-[var(--color-muted)]">
          {siteContent.about.intro}
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
          {siteContent.about.pillarsHeading}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {siteContent.about.pillars.map((pillar) => (
            <div
              key={pillar.code}
              className="card-3d space-y-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[18px] font-semibold text-[var(--color-text)]">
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

      <div className="space-y-6">
        {siteContent.about.sections.map((section, index) => (
          <section
            key={section.label}
            className="card-3d space-y-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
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

      <section className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-6">
        <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
          {siteContent.about.faqHeading}
        </h2>
        <div className="space-y-4">
          {siteContent.about.faqs.map((faq) => (
            <div
              key={faq.question}
              className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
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
