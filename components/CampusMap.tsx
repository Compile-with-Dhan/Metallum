import { siteContent } from "@/content/site";

export function CampusMap() {
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
            {siteContent.labels.mapHeading}
          </h2>
          <p className="text-[14px] text-[var(--color-muted)]">
            {siteContent.venue}
          </p>
        </div>
        <a
          href={siteContent.venueMapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[14px] font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline"
        >
          {siteContent.labels.openMap}
        </a>
      </div>

      <div className="overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]">
        <iframe
          src={siteContent.venueMapEmbedUrl}
          title={siteContent.labels.mapTitle}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-[280px] w-full border-0 dark:invert-[0.9] dark:hue-rotate-180 sm:h-[340px]"
        />
      </div>
    </section>
  );
}
