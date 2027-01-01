import type { Metadata } from "next";
import { siteContent } from "@/content/site";

export const metadata: Metadata = {
  title: siteContent.privacy.title,
  description: siteContent.privacy.intro,
};

export default function PrivacyPage() {
  return (
    <article className="max-w-[720px] space-y-8">
      <header className="glass-panel space-y-3 rounded-3xl p-6 sm:p-8">
        <p className="editorial-eyebrow">Legal &amp; Data</p>
        <h1 className="editorial-heading text-[clamp(2.4rem,5.5vw,3.75rem)]">
          {siteContent.privacy.title}
          <span className="text-[var(--color-accent)]">.</span>
        </h1>
        <span aria-hidden="true" className="editorial-bar block" />
        <p className="text-[16px] text-[var(--color-muted)]">
          {siteContent.privacy.intro}
        </p>
      </header>

      <div className="space-y-4">
        {siteContent.privacy.sections.map((section, index) => (
          <section
            key={section.heading}
            className="glass-panel space-y-2 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
                {section.heading}
              </h2>
              <span aria-hidden="true" className="section-index">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <p className="text-[16px] text-[var(--color-muted)]">
              {section.body}
            </p>
          </section>
        ))}
      </div>
    </article>
  );
}
