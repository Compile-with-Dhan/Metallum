import Link from "next/link";
import { CampusMap } from "@/components/CampusMap";
import { SocialIcon } from "@/components/SocialIcon";
import { siteContent } from "@/content/site";

export function Footer() {
  const activeSocials = siteContent.socialLinks.filter(
    (item) => item.href.trim().length > 0
  );

  return (
    <footer className="relative z-10 border-t border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-8 px-4 py-10 md:grid-cols-[1.1fr_1fr_auto] md:items-start">
        <div className="space-y-3">
          <p className="font-display text-[22px] font-bold uppercase tracking-wide text-[var(--color-text)]">
            {siteContent.edition}
          </p>
          <p className="text-[14px] text-[var(--color-muted)]">
            {siteContent.shortIntro}
          </p>
          <p className="font-mono text-[12px] text-[var(--color-muted)]">
            {siteContent.venue}
          </p>
          <div className="pt-1">
            <a
              href={siteContent.venueMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)]"
            >
              <span>{siteContent.labels.openMap}</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        <div className="min-w-0 space-y-2">
          <CampusMap />
        </div>

        <div className="flex flex-col gap-6 text-[14px] sm:flex-row sm:gap-8">
          <div className="space-y-1.5">
            <p className="font-semibold text-[var(--color-text)]">
              {siteContent.labels.contactHeading}
            </p>
            <p className="text-[var(--color-muted)]">
              {siteContent.labels.emailPrefix}: {siteContent.contactEmail}
            </p>
            <p className="text-[var(--color-muted)]">
              {siteContent.labels.phonePrefix}: {siteContent.contactPhone}
            </p>
          </div>

          <div className="space-y-2">
            <p className="font-semibold text-[var(--color-text)]">
              {siteContent.labels.linksHeading}
            </p>
            <ul className="space-y-1.5">
              {activeSocials.length > 0 ? (
                activeSocials.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-[var(--color-muted)] underline-offset-4 hover:text-[var(--color-text)] hover:underline"
                    >
                      <SocialIcon platform={item.platform} />
                      <span>{item.label}</span>
                    </a>
                  </li>
                ))
              ) : (
                <li className="text-[var(--color-muted)]">
                  {siteContent.labels.socialTba}
                </li>
              )}
              <li>
                <Link
                  href="/privacy"
                  className="text-[var(--color-muted)] underline-offset-4 hover:text-[var(--color-text)] hover:underline"
                >
                  {siteContent.labels.privacyLink}
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
