import type { Metadata } from "next";
import Image from "next/image";
import { sponsorsContent, type SponsorItem } from "@/content/sponsors";
import { getSponsorsConfig } from "@/lib/site-content";
import { isSafeExternalHttpsUrl } from "@/lib/validation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: sponsorsContent.heading,
  description: sponsorsContent.intro,
};

function groupByTier(items: SponsorItem[]): Array<[string, SponsorItem[]]> {
  const groups = new Map<string, SponsorItem[]>();
  for (const item of items) {
    if (!item.permitted) continue;
    const existing = groups.get(item.tier) ?? [];
    existing.push(item);
    groups.set(item.tier, existing);
  }
  return Array.from(groups.entries());
}

export default async function SponsorsPage() {
  const liveSponsors = await getSponsorsConfig();
  const groupedSponsors = groupByTier(liveSponsors.items);
  const safeBrochureUrl =
    liveSponsors.brochureLink && isSafeExternalHttpsUrl(liveSponsors.brochureLink)
      ? liveSponsors.brochureLink
      : "";

  return (
    <div className="w-full min-w-0 space-y-10 md:space-y-16">
      <header className="card-3d max-w-[720px] space-y-3 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-4 sm:p-6">
        <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)] md:text-[40px]">
          {liveSponsors.heading}
        </h1>
        <p className="text-[16px] text-[var(--color-muted)]">
          {liveSponsors.intro}
        </p>
      </header>

      {groupedSponsors.length > 0 ? (
        <div className="space-y-10">
          {groupedSponsors.map(([tier, items]) => (
            <section key={tier} className="space-y-4">
              <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
                {tier}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {items.map((sponsor) => {
                  const safeWebsite =
                    sponsor.website && isSafeExternalHttpsUrl(sponsor.website)
                      ? sponsor.website
                      : "";

                  return (
                    <div
                      key={`${sponsor.tier}-${sponsor.name}`}
                      className="flex items-center justify-between gap-4 rounded-[6px] border border-[var(--color-border)] p-4"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="hud-wrap-anywhere text-[16px] font-semibold text-[var(--color-text)]">
                          {sponsor.name}
                        </p>
                        {safeWebsite ? (
                          <a
                            href={safeWebsite}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hud-wrap-anywhere inline-block text-[14px] text-[var(--color-accent)] underline-offset-4 hover:underline"
                          >
                            {safeWebsite}
                          </a>
                        ) : null}
                      </div>
                      {sponsor.logoPath ? (
                        <div className="relative h-12 w-24 shrink-0 overflow-hidden rounded-[4px] border border-[var(--color-border)] bg-[#E8E6E1] p-1">
                          <Image
                            src={sponsor.logoPath}
                            alt={sponsor.name}
                            fill
                            sizes="96px"
                            unoptimized={
                              sponsor.logoPath.endsWith(".svg") ||
                              !sponsor.logoPath.startsWith("/")
                            }
                            className="object-contain"
                          />
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <section className="card-3d rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-6">
          <p className="text-[16px] text-[var(--color-muted)]">
            {liveSponsors.emptyMessage}
          </p>
        </section>
      )}

      <section className="space-y-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-6">
        <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
          {liveSponsors.contactHeading}
        </h2>
        <p className="hud-wrap-anywhere text-[14px] text-[var(--color-muted)]">
          {liveSponsors.contactEmailLabel}: {liveSponsors.contactEmail}
        </p>
        <p className="hud-wrap-anywhere text-[14px] text-[var(--color-muted)]">
          {liveSponsors.brochureLabel}:{" "}
          {safeBrochureUrl ? (
            <a
              href={safeBrochureUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--color-accent)] underline-offset-4 hover:underline"
            >
              {safeBrochureUrl}
            </a>
          ) : (
            liveSponsors.brochureTba
          )}
        </p>
      </section>
    </div>
  );
}
