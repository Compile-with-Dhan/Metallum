import { siteContent } from "@/content/site";

export default function HomePage() {
  return (
    <section className="space-y-4">
      <p className="text-[14px] font-semibold text-[var(--color-accent)]">
        {siteContent.edition}
      </p>
      <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-[var(--color-text)] md:text-[40px]">
        {siteContent.eventName}
      </h1>
      <p className="max-w-[65ch] text-[16px] text-[var(--color-muted)]">
        {siteContent.shortIntro}
      </p>
      <div className="grid gap-4 pt-4 sm:grid-cols-2">
        <div className="rounded-[6px] border border-[var(--color-border)] p-4">
          <p className="text-[14px] font-semibold text-[var(--color-text)]">
            {siteContent.labels.dates}
          </p>
          <p className="mt-1 text-[14px] text-[var(--color-muted)]">
            {siteContent.dateRangeDisplay}
          </p>
        </div>
        <div className="rounded-[6px] border border-[var(--color-border)] p-4">
          <p className="text-[14px] font-semibold text-[var(--color-text)]">
            {siteContent.labels.venue}
          </p>
          <p className="mt-1 text-[14px] text-[var(--color-muted)]">
            {siteContent.venue}
          </p>
        </div>
      </div>
    </section>
  );
}
