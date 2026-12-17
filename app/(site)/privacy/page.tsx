import type { Metadata } from "next";
import { siteContent } from "@/content/site";

export const metadata: Metadata = {
  title: siteContent.privacy.title,
  description: siteContent.privacy.intro,
};

export default function PrivacyPage() {
  return (
    <article className="max-w-[720px] space-y-8">
      <header className="card-3d space-y-3 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-6">
        <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)] md:text-[40px]">
          {siteContent.privacy.title}
        </h1>
        <p className="text-[16px] text-[var(--color-muted)]">
          {siteContent.privacy.intro}
        </p>
      </header>

      <div className="space-y-5">
        {siteContent.privacy.sections.map((section, index) => (
          <section
            key={section.heading}
            className="card-3d space-y-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-6"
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
