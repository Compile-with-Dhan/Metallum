import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SocialIcon } from "@/components/SocialIcon";
import { TiltCard } from "@/components/TiltCard";
import { merchContent } from "@/content/merch";
import { siteContent } from "@/content/site";

export const metadata: Metadata = {
  title: merchContent.heading,
  description: merchContent.intro,
};

export default function MerchPage() {
  const activeSocials = siteContent.socialLinks.filter(
    (item) => item.href.trim().length > 0
  );

  return (
    <div className="space-y-10 md:space-y-16">
      <header className="card-3d max-w-[720px] space-y-3 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-6">
        <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)] md:text-[40px]">
          {merchContent.heading}
        </h1>
        <p className="text-[16px] text-[var(--color-muted)]">
          {merchContent.intro}
        </p>
      </header>

      <section className="space-y-6">
        {merchContent.items.map((item) => (
          <article
            key={item.slug}
            className="card-3d grid gap-6 overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-6 md:grid-cols-[minmax(0,360px)_1fr]"
          >
            <TiltCard>
              <div className="card-3d relative aspect-square overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]">
                <Image
                  src={item.image}
                  alt={item.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 360px"
                  priority
                  className="object-cover"
                />
              </div>
            </TiltCard>

            <div className="flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-0.5 text-[14px] font-semibold text-[var(--color-accent)]">
                    {item.edition}
                  </span>
                  <span className="text-[14px] font-semibold tabular-nums text-[var(--color-muted)]">
                    {merchContent.priceLabel}: {item.price}
                  </span>
                </div>

                <h2 className="text-[24px] font-semibold leading-tight text-[var(--color-text)] md:text-[28px]">
                  {item.name}
                </h2>
                <p className="text-[16px] text-[var(--color-muted)]">
                  {item.summary}
                </p>

                <dl className="divide-y divide-[var(--color-border)] rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]">
                  {item.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex items-center justify-between gap-4 px-4 py-2.5 text-[14px]"
                    >
                      <dt className="font-semibold text-[var(--color-text)]">
                        {spec.label}
                      </dt>
                      <dd className="text-[var(--color-muted)]">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="space-y-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                <p className="text-[14px] font-semibold text-[var(--color-text)]">
                  {merchContent.noteHeading}
                </p>
                <p className="text-[14px] text-[var(--color-muted)]">
                  {merchContent.noteText}
                </p>
                {activeSocials.length > 0 ? (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {activeSocials.map((social) => (
                      <a
                        key={social.label}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-3d-secondary inline-flex min-h-11 items-center gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[14px] font-semibold text-[var(--color-text)]"
                      >
                        <SocialIcon platform={social.platform} />
                        <span>{social.label}</span>
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </section>

      <div>
        <Link
          href="/events"
          className="btn-3d-secondary inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)]"
        >
          ← {siteContent.home.viewAllEventsLabel}
        </Link>
      </div>
    </div>
  );
}
