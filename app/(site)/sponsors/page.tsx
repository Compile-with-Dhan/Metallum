import type { Metadata } from "next";
import Image from "next/image";
import { sponsorsContent, type SponsorItem } from "@/content/sponsors";
import { getSponsorsConfig } from "@/lib/site-content";
import {
  getBrochureDownloadUrl,
  isSafeBrochureUrl,
  isSafeExternalHttpsUrl,
} from "@/lib/validation";

export const revalidate = 60;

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
    liveSponsors.brochureLink.trim().length > 0 &&
    isSafeBrochureUrl(liveSponsors.brochureLink.trim())
      ? liveSponsors.brochureLink.trim()
      : "";
  const isLocalBrochure = safeBrochureUrl.startsWith("/");
  const brochureDownloadUrl = getBrochureDownloadUrl(safeBrochureUrl);
  const hasPastSponsorsImage = liveSponsors.pastSponsorsImage.trim().length > 0;

  return (
    <div className="w-full min-w-0 space-y-10 md:space-y-14">
      <header className="glass-panel max-w-[720px] space-y-3 rounded-3xl p-6 sm:p-8">
        <p className="editorial-eyebrow">Allies &amp; Partners</p>
        <h1 className="editorial-heading text-[clamp(2.4rem,5.5vw,3.75rem)]">
          {liveSponsors.heading}
          <span className="text-[var(--color-accent)]">.</span>
        </h1>
        <span aria-hidden="true" className="editorial-bar block" />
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

      {hasPastSponsorsImage ? (
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-[20px] font-semibold text-[var(--color-text)] md:text-[24px]">
              {liveSponsors.pastSponsorsHeading}
            </h2>
            <p className="text-[14px] text-[var(--color-muted)] sm:text-[15px]">
              {liveSponsors.pastSponsorsIntro}
            </p>
          </div>
          <div className="glass-panel max-w-[780px] overflow-hidden rounded-3xl p-3 sm:p-5">
            <div className="overflow-hidden rounded-2xl bg-white p-2 sm:p-3">
              <Image
                src={liveSponsors.pastSponsorsImage}
                alt={liveSponsors.pastSponsorsImageAlt}
                width={1080}
                height={1086}
                sizes="(max-width: 780px) 100vw, 760px"
                className="h-auto w-full rounded-xl object-contain"
              />
            </div>
          </div>
        </section>
      ) : null}

      <section className="glass-panel space-y-4 rounded-3xl p-5 sm:p-7">
        <div className="space-y-2">
          <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
            {liveSponsors.contactHeading}
          </h2>
          <p className="hud-wrap-anywhere text-[14px] text-[var(--color-muted)]">
            {liveSponsors.contactEmailLabel}: {liveSponsors.contactEmail}
          </p>
        </div>

        <div className="space-y-2">
          <p className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            {liveSponsors.brochureLabel}
          </p>
          {safeBrochureUrl ? (
            <div className="flex flex-wrap gap-3">
              <a
                href={safeBrochureUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-accent)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)] hover:opacity-90"
              >
                <svg
                  aria-hidden="true"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="square"
                >
                  <path d="M14 2H6v20h12V6z" />
                  <path d="M14 2v4h4" />
                  <path d="M9 13h6M9 17h4" />
                </svg>
                <span>{liveSponsors.brochureViewLabel}</span>
              </a>
              {brochureDownloadUrl ? (
                <a
                  href={brochureDownloadUrl}
                  target={isLocalBrochure ? undefined : "_blank"}
                  rel={isLocalBrochure ? undefined : "noopener noreferrer"}
                  download={
                    isLocalBrochure
                      ? "Metallum-8.0-Sponsorship-Brochure.pdf"
                      : undefined
                  }
                  className="inline-flex min-h-11 items-center gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-text)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
                >
                  <svg
                    aria-hidden="true"
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="square"
                  >
                    <path d="M12 3v12" />
                    <path d="M7 10l5 5 5-5" />
                    <path d="M5 20h14" />
                  </svg>
                  <span>{liveSponsors.brochureDownloadLabel}</span>
                </a>
              ) : null}
            </div>
          ) : (
            <p className="text-[14px] text-[var(--color-muted)]">
              {liveSponsors.brochureTba}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
