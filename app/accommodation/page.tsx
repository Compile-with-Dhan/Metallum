import { siteContent } from "@/content/site";

export default function AccommodationPage() {
  return (
    <div className="max-w-[780px] space-y-10 md:space-y-16">
      <header className="space-y-3">
        <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)] md:text-[40px]">
          {siteContent.accommodation.heading}
        </h1>
        <p className="text-[16px] text-[var(--color-muted)]">
          {siteContent.accommodation.intro}
        </p>
      </header>

      <section className="divide-y divide-[var(--color-border)] rounded-[6px] border border-[var(--color-border)]">
        {siteContent.accommodation.details.map((row) => (
          <div
            key={row.label}
            className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:justify-between sm:gap-4"
          >
            <p className="text-[14px] font-semibold text-[var(--color-text)]">
              {row.label}
            </p>
            <p className="text-[14px] text-[var(--color-muted)] sm:text-right">
              {row.value}
            </p>
          </div>
        ))}
      </section>

      <section className="space-y-2 rounded-[6px] border border-[var(--color-border)] p-5">
        <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
          {siteContent.accommodation.formPlaceholderHeading}
        </h2>
        <p className="text-[14px] text-[var(--color-muted)]">
          {siteContent.accommodation.formPlaceholderText}
        </p>
      </section>
    </div>
  );
}
