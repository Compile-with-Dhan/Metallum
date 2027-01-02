import Image from "next/image";
import Link from "next/link";
import { CampusMap } from "@/components/CampusMap";
import { MERCH_COMING_SOON, merchContent } from "@/content/merch";
import { siteContent } from "@/content/site";
import { getMerchConfig } from "@/lib/site-content";

export async function Footer() {
  const merchConfig = MERCH_COMING_SOON ? null : await getMerchConfig();
  const featuredMerch = merchConfig?.items[0] ?? null;

  return (
    <footer
      id="contact"
      className="relative z-20 border-t border-[var(--color-border)] bg-[var(--color-bg)] lg:bg-[var(--color-surface-glass)] lg:backdrop-blur-md"
    >
      <div className="mx-auto max-w-[1220px] px-4 py-10 sm:px-6 lg:py-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-x-8 lg:gap-y-6">
          <section className="order-1 flex min-w-0 flex-wrap items-start justify-between gap-4 lg:col-span-7">
            <div className="min-w-0 space-y-1.5">
              <p className="editorial-eyebrow">
                {siteContent.labels.locationHeading}
              </p>
              <h2 className="font-display text-[22px] font-black uppercase tracking-[-0.02em] text-[var(--color-text)] sm:text-[26px]">
                {siteContent.venue}
              </h2>
              <p className="text-[14px] text-[var(--color-muted)]">
                {siteContent.venueAddress}
              </p>
            </div>
            <a
              href={siteContent.venueMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-3d-secondary inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-5 py-2 text-[13px] font-bold uppercase tracking-wider text-[var(--color-text)]"
            >
              <span>{siteContent.labels.openMap}</span>
              <span aria-hidden="true" className="text-[var(--color-accent)]">
                →
              </span>
            </a>
          </section>

          <section className="order-2 min-w-0 space-y-2.5 lg:col-span-5 lg:row-span-2">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
              {siteContent.labels.mapTitle}
            </p>
            <CampusMap />
          </section>

          <div className="order-3 grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            <section className="flex min-w-0 flex-col gap-2.5 text-[14px]">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
                {siteContent.labels.contactHeading}
              </h2>
              <div className="glass-panel flex-1 space-y-2 rounded-2xl p-4 sm:p-5">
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

            {MERCH_COMING_SOON ? (
              <section className="flex min-w-0 flex-col gap-2.5">
                <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
                  {siteContent.labels.merchandiseHeading}
                </h2>
                <Link
                  href="/merch"
                  className="glass-panel glass-panel-hover flex flex-1 flex-col justify-center gap-1.5 rounded-2xl p-4 sm:p-5"
                >
                  <span className="font-bold text-[var(--color-text)]">
                    {merchContent.comingSoonHeading}
                  </span>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                    {merchContent.comingSoonBadge} →
                  </span>
                </Link>
              </section>
            ) : featuredMerch && merchConfig ? (
              <section className="flex min-w-0 flex-col gap-2.5">
                <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
                  {siteContent.labels.merchandiseHeading}
                </h2>
                <div className="glass-panel glass-panel-hover flex flex-1 items-center gap-3.5 rounded-2xl p-4">
                  {featuredMerch.image ? (
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)]">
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
                      className="hud-wrap-anywhere block font-bold text-[var(--color-text)] underline-offset-4 hover:text-[var(--color-accent)] hover:underline"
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

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-border)] pt-5">
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/"
              className="font-display text-[16px] font-black uppercase tracking-[-0.02em] text-[var(--color-text)]"
            >
              <span className="text-[var(--color-accent)]">
                {siteContent.eventName.slice(0, 1)}
              </span>
              {siteContent.eventName.slice(1)}
            </Link>
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--color-muted)]">
              © 2027 {siteContent.edition} · {siteContent.college}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
            <Link
              href="/events"
              className="inline-flex min-h-10 items-center hover:text-[var(--color-accent)]"
            >
              Events
            </Link>
            <Link
              href="/about"
              className="inline-flex min-h-10 items-center hover:text-[var(--color-accent)]"
            >
              About
            </Link>
            <Link
              href="/privacy"
              className="inline-flex min-h-10 items-center hover:text-[var(--color-accent)]"
            >
              {siteContent.labels.privacyLink}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
