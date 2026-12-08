import Image from "next/image";
import { sponsorsContent, type SponsorItem } from "@/content/sponsors";
import type { LiveSponsorsConfig } from "@/lib/admin-types";
import { isSafeExternalHttpsUrl } from "@/lib/validation";
import { valueOrTba } from "./PanelDetailList";
import { SlashDivider } from "./SlashDivider";

const TIER_COLOURS: Record<string, string> = {
  platinum: "#E5E4E2",
  gold: "#D4AF37",
  silver: "#C0C0C0",
  bronze: "#CD7F32",
};

function getTierOutlineColour(tier: string): string {
  return TIER_COLOURS[tier.toLowerCase().trim()] ?? "var(--color-border)";
}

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

export function SponsorsPanel({
  config = sponsorsContent,
}: {
  config?: LiveSponsorsConfig;
}) {
  const groupedSponsors = groupByTier(config.items);
  const safeBrochureUrl =
    config.brochureLink.trim().length > 0 &&
    isSafeExternalHttpsUrl(config.brochureLink)
      ? config.brochureLink
      : "";

  return (
    <div className="space-y-6">
      {groupedSponsors.length > 0 ? (
        <div className="space-y-6">
          {groupedSponsors.map(([tier, items], tierIndex) => {
            const tierColour = getTierOutlineColour(tier);

            return (
              <div key={tier} className="space-y-6">
                {tierIndex > 0 ? <SlashDivider /> : null}
                <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: tierColour }}
                    className="inline-block h-3 w-[3px]"
                  />
                  <h3
                    style={{ color: tierColour }}
                    className="font-mono text-[12px] font-semibold uppercase tracking-wider"
                  >
                    {tier}
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {items.map((sponsor) => {
                    const hasLogo = sponsor.logoPath.trim().length > 0;
                    const isSvg = sponsor.logoPath.endsWith(".svg");
                    const isRemote = !sponsor.logoPath.startsWith("/");
                    const safeWebsite =
                      sponsor.website.trim().length > 0 &&
                      isSafeExternalHttpsUrl(sponsor.website)
                        ? sponsor.website
                        : "";

                    return (
                      <div
                        key={sponsor.name}
                        style={{ backgroundColor: tierColour }}
                        className="hud-card-clip p-[1px]"
                      >
                        <div className="hud-card-clip space-y-3 bg-[var(--color-bg)] p-4">
                          {hasLogo ? (
                            <div className="relative h-24 w-full overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[#E8E6E1]">
                              <Image
                                src={sponsor.logoPath}
                                alt={`${sponsor.name} logo`}
                                fill
                                sizes="(max-width: 640px) 100vw, 240px"
                                unoptimized={isSvg || isRemote}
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
                            {safeWebsite ? (
                              <a
                                href={safeWebsite}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-block break-all text-[13px] text-[var(--color-accent)] underline-offset-4 hover:underline"
                              >
                                {safeWebsite}
                              </a>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                </section>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
          <p className="text-[14px] text-[var(--color-muted)]">
            {config.emptyMessage}
          </p>
        </div>
      )}

      <SlashDivider />

      <section className="space-y-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
        <h3 className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
          {config.contactHeading}
        </h3>
        <p className="text-[14px] text-[var(--color-text)]">
          <span className="text-[var(--color-muted)]">
            {config.contactEmailLabel}:{" "}
          </span>
          {valueOrTba(config.contactEmail)}
        </p>
        <p className="text-[14px] text-[var(--color-text)]">
          <span className="text-[var(--color-muted)]">
            {config.brochureLabel}:{" "}
          </span>
          {safeBrochureUrl ? (
            <a
              href={safeBrochureUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--color-accent)] underline-offset-4 hover:underline"
            >
              {config.brochureLabel}
            </a>
          ) : (
            valueOrTba(config.brochureTba)
          )}
        </p>
      </section>
    </div>
  );
}
