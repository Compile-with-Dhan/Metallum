import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { merchContent } from "@/content/merch";
import { siteContent } from "@/content/site";
import { getMerchConfig } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: merchContent.heading,
  description: merchContent.intro,
};

export default async function MerchPage() {
  const liveMerch = await getMerchConfig();

  return (
    <div className="w-full min-w-0 space-y-10 md:space-y-16">
      <header className="card-3d max-w-[720px] space-y-3 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-4 sm:p-6">
        <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)] md:text-[40px]">
          {liveMerch.heading}
        </h1>
        <p className="text-[16px] text-[var(--color-muted)]">
          {liveMerch.intro}
        </p>
      </header>

      <section className="space-y-6">
        {liveMerch.items.map((item) => (
          <article
            key={item.slug}
            className="card-3d grid gap-6 overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-6 md:grid-cols-[minmax(0,360px)_1fr]"
          >
            <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]">
              {item.image ? (
                <Image
                  src={item.image}
                  alt={item.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 360px"
                  priority
                  unoptimized={
                    item.image.endsWith(".svg") || !item.image.startsWith("/")
                  }
                  className="object-cover"
                />
              ) : (
                <span className="font-mono text-[13px] text-[var(--color-muted)]">
                  TBA
                </span>
              )}
            </div>

            <div className="flex min-w-0 flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-0.5 text-[14px] font-semibold text-[var(--color-accent)]">
                    {item.edition}
                  </span>
                  <div className="flex flex-wrap items-center gap-3 text-[14px] font-semibold tabular-nums text-[var(--color-muted)]">
                    <span>
                      {liveMerch.priceLabel}: {item.price}
                    </span>
                    <span>
                      {liveMerch.statusLabel}: {item.status}
                    </span>
                  </div>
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
                      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 text-[14px]"
                    >
                      <dt className="min-w-0 font-semibold text-[var(--color-text)]">
                        {spec.label}
                      </dt>
                      <dd className="min-w-0 hud-wrap-anywhere text-[var(--color-muted)]">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="space-y-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                <p className="text-[14px] font-semibold text-[var(--color-text)]">
                  {liveMerch.noteHeading}
                </p>
                <p className="text-[14px] text-[var(--color-muted)]">
                  {liveMerch.noteText}
                </p>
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
