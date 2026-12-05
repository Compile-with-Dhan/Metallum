import { siteContent } from "@/content/site";

export function CampusMap() {
  return (
    <div className="overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]">
      <iframe
        src={siteContent.venueMapEmbedUrl}
        title={siteContent.labels.mapTitle}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="block h-[180px] w-full border-0 dark:invert-[0.9] dark:hue-rotate-180"
      />
    </div>
  );
}
