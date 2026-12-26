import Image from "next/image";
import Link from "next/link";
import { CampusMap } from "@/components/CampusMap";
import { siteContent } from "@/content/site";
import { getMerchConfig } from "@/lib/site-content";

export async function Footer() {
  const merchConfig = await getMerchConfig();
  const featuredMerch = merchConfig.items[0];

  return (
    <footer className="relative z-20 border-t border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6 lg:py-9">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
          <div className="min-w-0 space-y-6 lg:col-span-7">
            <section className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <h2 className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                  {siteContent.labels.locationHeading}
                </h2>
                <p className="text-[16px] font-semibold text-[var(--color-text)]">
                  {siteContent.venue}
                </p>
                <p className="text-[14px] text-[var(--color-muted)]">
                  {siteContent.venueAddress}
                </p>
              </div>
              <a
                href={siteContent.venueMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hud-btn-press inline-flex min-h-11 shrink-0"
              >
                <span className="hud-btn-clip inline-flex min-h-11 bg-[var(--color-border)] p-[1px] hover:bg-[var(--color-accent)]">
                  <span className="hud-btn-clip inline-flex min-h-[42px] items-center gap-2 bg-[var(--color-surface)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)]">
                    <span>{siteContent.labels.openMap}</span>
                    <span aria-hidden="true">→</span>
                  </span>
                </span>
              </a>
            </section>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <section className="flex min-w-0 flex-col gap-2.5 text-[14px]">
                <h2 className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                  {siteContent.labels.contactHeading}
                </h2>
                <div className="flex-1 space-y-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                  <p className="hud-wrap-anywhere text-[var(--color-muted)]">
                    <span className="font-semibold text-[var(--color-text)]">
                      {siteContent.labels.emailPrefix}:{" "}
                    </span>
                    {siteContent.contactEmail !== "TBA" ? (
                      <a
                        href={`mailto:${siteContent.contactEmail}`}
                        className="underline-offset-4 hover:text-[var(--color-accent)] hover:underline"
                      >
                        {siteContent.contactEmail}
                      </a>
                    ) : (
                      siteContent.contactEmail
                    )}
                  </p>
                  <p className="hud-wrap-anywhere text-[var(--color-muted)]">
                    <span className="font-semibold text-[var(--color-text)]">
                      {siteContent.labels.phonePrefix}:{" "}
                    </span>
                    {siteContent.contactPhone}
                  </p>
                </div>
              </section>

              {featuredMerch ? (
                <section className="flex min-w-0 flex-col gap-2.5">
                  <h2 className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                    {siteContent.labels.merchandiseHeading}
                  </h2>
                  <div className="flex flex-1 items-center gap-3.5 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                    {featuredMerch.image ? (
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)]">
                        <Image
                          src={featuredMerch.image}
                          alt={featuredMerch.imageAlt}
                          fill
                          sizes="64px"
                          unoptimized={
                            featuredMerch.image.endsWith(".svg") ||
                            !featuredMerch.image.startsWith("/")
                          }
                          className="object-cover"
                        />
                      </div>
                    ) : null}
                    <div className="min-w-0 space-y-1 text-[13px]">
                      <Link
                        href="/merch"
                        className="hud-wrap-anywhere block font-semibold text-[var(--color-text)] underline-offset-4 hover:text-[var(--color-accent)] hover:underline"
                      >
                        {featuredMerch.name}
                      </Link>
                      <p className="hud-wrap-anywhere font-mono text-[11px] text-[var(--color-muted)]">
                        {merchConfig.priceLabel}: {featuredMerch.price} ·{" "}
                        {merchConfig.statusLabel}: {featuredMerch.status}
                      </p>
                    </div>
                  </div>
                </section>
              ) : null}
            </div>
          </div>

          <section className="min-w-0 space-y-2.5 lg:col-span-5">
            <p className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              {siteContent.labels.mapTitle}
            </p>
            <CampusMap />
          </section>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--color-border)] pt-4 font-mono text-[12px] text-[var(--color-muted)]">
          <Link
            href="/privacy"
            className="inline-flex min-h-11 items-center underline-offset-4 hover:text-[var(--color-text)] hover:underline"
          >
            {siteContent.labels.privacyLink}
          </Link>
        </div>
      </div>
    </footer>
  );
}
