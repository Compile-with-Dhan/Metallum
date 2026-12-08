import { siteContent } from "@/content/site";

export function CampusMap() {
  return (
    <div className="w-full aspect-[16/10] max-h-[260px] overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]">
      <iframe
        src={siteContent.venueMapEmbedUrl}
        title={siteContent.labels.mapTitle}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="block h-full w-full border-0 invert-[0.9] hue-rotate-180"
      />
    </div>
  );
}
