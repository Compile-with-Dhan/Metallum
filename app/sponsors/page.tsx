import type { Metadata } from "next";
import { sponsorsContent, type SponsorItem } from "@/content/sponsors";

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

export default function SponsorsPage() {
  const groupedSponsors = groupByTier(sponsorsContent.items);

  return (
    <div className="space-y-10 md:space-y-16">
      <header className="card-3d max-w-[720px] space-y-3 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-6">
        <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)] md:text-[40px]">
          {sponsorsContent.heading}
        </h1>
        <p className="text-[16px] text-[var(--color-muted)]">
          {sponsorsContent.intro}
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
                {items.map((sponsor) => (
                  <div
                    key={sponsor.name}
                    className="flex items-center justify-between gap-4 rounded-[6px] border border-[var(--color-border)] p-4"
                  >
                    <div className="space-y-1">
                      <p className="text-[16px] font-semibold text-[var(--color-text)]">
                        {sponsor.name}
                      </p>
                      {sponsor.website ? (
                        <a
                          href={sponsor.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[14px] text-[var(--color-accent)] underline-offset-4 hover:underline"
                        >
                          {sponsor.website}
                        </a>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <section className="card-3d rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-6">
          <p className="text-[16px] text-[var(--color-muted)]">
            {sponsorsContent.emptyMessage}
          </p>
        </section>
      )}

      <section className="space-y-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-6">
        <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
          {sponsorsContent.contactHeading}
        </h2>
        <p className="text-[14px] text-[var(--color-muted)]">
          {sponsorsContent.contactEmailLabel}: {sponsorsContent.contactEmail}
        </p>
        <p className="text-[14px] text-[var(--color-muted)]">
          {sponsorsContent.brochureLabel}:{" "}
          {sponsorsContent.brochureLink ? (
            <a
              href={sponsorsContent.brochureLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--color-accent)] underline-offset-4 hover:underline"
            >
              {sponsorsContent.brochureLink}
            </a>
          ) : (
            sponsorsContent.brochureTba
          )}
        </p>
      </section>
    </div>
  );
}
