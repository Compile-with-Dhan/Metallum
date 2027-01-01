import Image from "next/image";
import { sponsorsContent, type SponsorItem } from "@/content/sponsors";
import type { LiveSponsorsConfig } from "@/lib/admin-types";
import {
  getBrochureDownloadUrl,
  isSafeBrochureUrl,
  isSafeExternalHttpsUrl,
} from "@/lib/validation";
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
    isSafeBrochureUrl(config.brochureLink.trim())
      ? config.brochureLink.trim()
      : "";
  const isLocalBrochure = safeBrochureUrl.startsWith("/");
  const brochureDownloadUrl = getBrochureDownloadUrl(safeBrochureUrl);
  const hasPastSponsorsImage = config.pastSponsorsImage.trim().length > 0;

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
                          className="hud-card-clip p-[1px] transition-[transform,box-shadow] duration-300 ease-out hover:[transform:perspective(800px)_rotateX(7deg)_rotateY(-7deg)_translateY(-4px)] motion-reduce:transition-none motion-reduce:hover:[transform:none]"
                        >
                          <div className="hud-card-clip h-full space-y-3 bg-[var(--color-surface-glass)] backdrop-blur-md shadow-[inset_0_1px_0_var(--color-specular),0_5px_0_rgba(0,0,0,0.14),0_18px_30px_-14px_rgba(0,0,0,0.4)] p-4">
                            {hasLogo ? (
                              <div className="relative h-24 w-full overflow-hidden rounded-[14px] border border-[var(--color-border)] bg-[#E8E6E1]">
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
                              <div className="flex h-24 w-full items-center justify-center rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-center">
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
        <div className="rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface-glass)] backdrop-blur-md shadow-[inset_0_1px_0_var(--color-specular),0_5px_0_rgba(0,0,0,0.14),0_18px_30px_-14px_rgba(0,0,0,0.4)] p-5">
          <p className="text-[14px] text-[var(--color-muted)]">
            {config.emptyMessage}
          </p>
        </div>
      )}

      {hasPastSponsorsImage ? (
        <>
          <SlashDivider />
          <section className="space-y-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-block h-3 w-[3px] bg-[var(--color-accent)]"
                />
                <h3 className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                  {config.pastSponsorsHeading}
                </h3>
              </div>
              <p className="text-[13px] text-[var(--color-muted)]">
                {config.pastSponsorsIntro}
              </p>
            </div>

            <div className="overflow-hidden rounded-[14px] border border-[var(--color-border)] bg-white p-2 sm:p-3">
              <Image
                src={config.pastSponsorsImage}
                alt={config.pastSponsorsImageAlt}
                width={1080}
                height={1086}
                sizes="(max-width: 640px) 100vw, 520px"
                className="h-auto w-full rounded-[4px] object-contain"
              />
            </div>
          </section>
        </>
      ) : null}

      <SlashDivider />

      <section className="space-y-3 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface-glass)] backdrop-blur-md shadow-[inset_0_1px_0_var(--color-specular),0_5px_0_rgba(0,0,0,0.14),0_18px_30px_-14px_rgba(0,0,0,0.4)] p-5">
        <h3 className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
          {config.contactHeading}
        </h3>
        <p className="hud-wrap-anywhere text-[14px] text-[var(--color-text)]">
          <span className="text-[var(--color-muted)]">
            {config.contactEmailLabel}:{" "}
          </span>
          {valueOrTba(config.contactEmail)}
        </p>

        <div className="space-y-2 pt-1">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            {config.brochureLabel}
          </p>
          {safeBrochureUrl ? (
            <div className="flex flex-wrap gap-2.5">
              <a
                href={safeBrochureUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-[14px] border border-[var(--color-accent)] bg-[var(--color-accent)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)] hover:opacity-90"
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
                <span>{config.brochureViewLabel}</span>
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
                  className="inline-flex min-h-11 items-center gap-2 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-text)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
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
                  <span>{config.brochureDownloadLabel}</span>
                </a>
              ) : null}
            </div>
          ) : (
            <p className="text-[14px] text-[var(--color-text)]">
              {valueOrTba(config.brochureTba)}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
