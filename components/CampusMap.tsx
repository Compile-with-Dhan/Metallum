import { siteContent } from "@/content/site";

export function CampusMap() {
  return (
    <div className="h-[200px] w-full overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] sm:h-[220px] lg:h-[244px]">
      <iframe
        src={siteContent.venueMapEmbedUrl}
        title={siteContent.labels.mapTitle}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="campus-map-iframe block h-full w-full border-0"
      />
    </div>
  );
}
