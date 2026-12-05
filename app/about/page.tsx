import type { Metadata } from "next";
import { CampusMap } from "@/components/CampusMap";
import { siteContent } from "@/content/site";

export const metadata: Metadata = {
  title: siteContent.about.heading,
  description: siteContent.about.intro,
};

export default function AboutPage() {
  return (
    <div className="max-w-[780px] space-y-10 md:space-y-16">
      <header className="space-y-3">
        <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)] md:text-[40px]">
          {siteContent.about.heading}
        </h1>
        <p className="text-[16px] text-[var(--color-muted)]">
          {siteContent.about.intro}
        </p>
      </header>

      <div className="space-y-8">
        {siteContent.about.sections.map((section) => (
          <section
            key={section.label}
            className="space-y-2 border-t border-[var(--color-border)] pt-6"
          >
            <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
              {section.label}
            </h2>
            <p className="text-[16px] text-[var(--color-muted)]">
              {section.value}
            </p>
          </section>
        ))}
      </div>

      <section className="space-y-4 border-t border-[var(--color-border)] pt-6">
        <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
          {siteContent.about.faqHeading}
        </h2>
        <div className="space-y-4">
          {siteContent.about.faqs.map((faq) => (
            <div
              key={faq.question}
              className="rounded-[6px] border border-[var(--color-border)] p-4"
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

      <CampusMap />
    </div>
  );
}
