import type { Metadata } from "next";
import { siteContent } from "@/content/site";

export const metadata: Metadata = {
  title: siteContent.privacy.title,
  description: siteContent.privacy.intro,
};

export default function PrivacyPage() {
  return (
    <article className="max-w-[720px] space-y-10">
      <header className="space-y-3">
        <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)] md:text-[40px]">
          {siteContent.privacy.title}
        </h1>
        <p className="text-[16px] text-[var(--color-muted)]">
          {siteContent.privacy.intro}
        </p>
      </header>

      <div className="space-y-8">
        {siteContent.privacy.sections.map((section) => (
          <section
            key={section.heading}
            className="space-y-2 border-t border-[var(--color-border)] pt-6"
          >
            <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
              {section.heading}
            </h2>
            <p className="text-[16px] text-[var(--color-muted)]">
              {section.body}
            </p>
          </section>
        ))}
      </div>
    </article>
  );
}
