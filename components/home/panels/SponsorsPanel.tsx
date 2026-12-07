import Image from "next/image";
import { sponsorsContent, type SponsorItem } from "@/content/sponsors";
import { valueOrTba } from "./PanelDetailList";

function groupByTier(items: SponsorItem[]): Array<[string, SponsorItem[]]> {
  const groups = new Map<string, SponsorItem[]>();
  for (const item of items) {
    if (!item.permitted) continue;
    const tierKey = valueOrTba(item.tier);
    const existing = groups.get(tierKey) ?? [];
    existing.push(item);
    groups.set(tierKey, existing);
  }
  return Array.from(groups.entries());
}

export function SponsorsPanel() {
  const groupedSponsors = groupByTier(sponsorsContent.items);

  return (
    <div className="space-y-6">
      {groupedSponsors.length > 0 ? (
        <div className="space-y-6">
          {groupedSponsors.map(([tier, items]) => (
            <section key={tier} className="space-y-3">
              <h3 className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                {tier}
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {items.map((sponsor) => {
                  const hasLogo = sponsor.logoPath.trim().length > 0;
                  const isSvg = sponsor.logoPath.endsWith(".svg");

                  return (
                    <div
                      key={sponsor.name}
                      className="space-y-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
                    >
                      {hasLogo ? (
                        <div className="relative h-24 w-full overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[#E8E6E1]">
                          <Image
                            src={sponsor.logoPath}
                            alt={`${sponsor.name} logo`}
                            fill
                            sizes="(max-width: 640px) 100vw, 240px"
                            unoptimized={isSvg}
                            className="object-contain p-3"
                          />
                        </div>
                      ) : (
                        <div className="flex h-24 w-full items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-center">
                          <span className="font-mono text-[12px] text-[var(--color-muted)]">
                            {sponsor.name}
                          </span>
                        </div>
                      )}

                      <div className="space-y-1">
                        <p className="text-[15px] font-semibold text-[var(--color-text)]">
                          {valueOrTba(sponsor.name)}
                        </p>
                        {sponsor.website.trim().length > 0 ? (
                          <a
                            href={sponsor.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block break-all text-[13px] text-[var(--color-accent)] underline-offset-4 hover:underline"
                          >
                            {sponsor.website}
                          </a>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
          <p className="text-[14px] text-[var(--color-muted)]">
            {sponsorsContent.emptyMessage}
          </p>
        </div>
      )}

      <section className="space-y-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
        <h3 className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
          {sponsorsContent.contactHeading}
        </h3>
        <p className="text-[14px] text-[var(--color-text)]">
          <span className="text-[var(--color-muted)]">
            {sponsorsContent.contactEmailLabel}:{" "}
          </span>
          {valueOrTba(sponsorsContent.contactEmail)}
        </p>
        <p className="text-[14px] text-[var(--color-text)]">
          <span className="text-[var(--color-muted)]">
            {sponsorsContent.brochureLabel}:{" "}
          </span>
          {sponsorsContent.brochureLink.trim().length > 0 ? (
            <a
              href={sponsorsContent.brochureLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--color-accent)] underline-offset-4 hover:underline"
            >
              {sponsorsContent.brochureLabel}
            </a>
          ) : (
            valueOrTba(sponsorsContent.brochureTba)
          )}
        </p>
      </section>
    </div>
  );
}
