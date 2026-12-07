import Image from "next/image";
import Link from "next/link";
import { adminSignOut } from "@/app/actions/admin-auth";
import { AuthErrorBanner } from "@/components/AuthErrorBanner";
import { Countdown } from "@/components/Countdown";
import { CrystalCube3D } from "@/components/CrystalCube3D";
import { EventCard } from "@/components/EventCard";
import { SocialIcon } from "@/components/SocialIcon";
import { TiltCard } from "@/components/TiltCard";
import { eventsContent } from "@/content/events";
import { siteContent } from "@/content/site";
import { getSiteMode } from "@/lib/admin-auth";
import { isAdminAuthenticated } from "@/lib/admin-session";
import { getSupabaseConfig } from "@/lib/supabase/config";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ authError?: string }>;
}) {
  const { authError } = await searchParams;
  const siteMode = getSiteMode();
  const isAdmin = await isAdminAuthenticated();
  const isComingSoonPublic = siteMode === "coming-soon" && !isAdmin;
  const supabaseConfigured = getSupabaseConfig() !== null;

  const activeSocials = siteContent.socialLinks.filter(
    (item) => item.href.trim().length > 0
  );

  const infoStrip = (
    <section className="card-3d grid divide-y divide-[var(--color-border)] overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      <div className="border-t-2 border-t-[var(--color-accent)] p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[14px] font-semibold text-[var(--color-text)]">
            {siteContent.labels.dates}
          </p>
          <span aria-hidden="true" className="section-index">
            01
          </span>
        </div>
        <p className="mt-2 text-[16px] font-semibold tabular-nums text-[var(--color-muted)]">
          {siteContent.dateRangeDisplay}
        </p>
      </div>
      <div className="border-t-2 border-t-[var(--color-border)] p-5 sm:border-t-[var(--color-accent)]">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[14px] font-semibold text-[var(--color-text)]">
            {siteContent.labels.venue}
          </p>
          <span aria-hidden="true" className="section-index">
            02
          </span>
        </div>
        <p className="mt-2 text-[16px] font-semibold text-[var(--color-muted)]">
          {siteContent.venue}
        </p>
      </div>
      <div className="border-t-2 border-t-[var(--color-border)] p-5 sm:border-t-[var(--color-accent)]">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[14px] font-semibold text-[var(--color-text)]">
            {siteContent.labels.eventsCount}
          </p>
          <span aria-hidden="true" className="section-index">
            03
          </span>
        </div>
        <p className="mt-2 text-[16px] font-semibold tabular-nums text-[var(--color-muted)]">
          {eventsContent.items.length}
        </p>
      </div>
    </section>
  );

  if (isComingSoonPublic) {
    return (
      <div className="space-y-10 md:space-y-16">
        {authError === "1" ? (
          <AuthErrorBanner
            message={siteContent.auth.callbackError}
            retryLabel={siteContent.auth.retryLabel}
            hint={siteContent.auth.inAppBrowserHint}
            isConfigured={supabaseConfigured}
          />
        ) : null}

        <section className="card-3d relative overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-10">
          <Image
            src={siteContent.heroImage}
            alt=""
            fill
            sizes="(max-width: 1100px) 100vw, 1100px"
            priority
            aria-hidden="true"
            className="pointer-events-none select-none object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#FAFAF9]/80 dark:bg-[#1C1917]/82"
          />
          <div className="relative z-10 flex items-center justify-between gap-8">
            <div className="max-w-[640px] space-y-4">
              <p className="inline-block rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1 text-[14px] font-semibold text-[var(--color-accent)]">
                {siteContent.waiting.statusBadge}
              </p>
              <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-[var(--color-text)] md:text-[40px]">
                {siteContent.eventName}
              </h1>
              <p className="max-w-[60ch] text-[16px] text-[var(--color-muted)]">
                {siteContent.shortIntro}
              </p>
            </div>
            <CrystalCube3D />
          </div>
        </section>

        {infoStrip}

        <section className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-6">
          <Countdown
            targetIso={siteContent.startDateIso}
            heading={siteContent.waiting.countdownHeading}
            liveMessage={siteContent.waiting.liveMessage}
            tbaNote={siteContent.waiting.tbaCountdownNote}
            labels={{
              days: siteContent.waiting.days,
              hours: siteContent.waiting.hours,
              minutes: siteContent.waiting.minutes,
              seconds: siteContent.waiting.seconds,
            }}
          />
        </section>

        <section className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-6">
          <div className="flex items-center gap-3 border-b border-[var(--color-border)] pb-3">
            <span aria-hidden="true" className="section-index">
              01
            </span>
            <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
              {siteContent.waiting.eventsPreviewHeading}
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {eventsContent.items.map((event) => (
              <TiltCard key={event.slug}>
                <div className="card-3d group flex items-center gap-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
                  <div
                    className={
                      event.imageFit === "contain"
                        ? "relative h-[63px] w-[112px] shrink-0 overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[#1C1917]"
                        : "relative h-[63px] w-[112px] shrink-0 overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)]"
                    }
                  >
                    <Image
                      src={event.image}
                      alt={event.imageAlt}
                      fill
                      sizes="112px"
                      unoptimized={event.image.endsWith(".svg")}
                      className={
                        event.imageFit === "contain"
                          ? "object-contain transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                          : "object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      }
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[16px] font-semibold text-[var(--color-text)]">
                      {event.name}
                    </p>
                    <p className="mt-0.5 text-[14px] text-[var(--color-muted)]">
                      {event.summary}
                    </p>
                  </div>
                </div>
              </TiltCard>
            ))}
          </div>
        </section>

        <section className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-6">
          <div className="flex items-center gap-3 border-b border-[var(--color-border)] pb-3">
            <span aria-hidden="true" className="section-index">
              02
            </span>
            <h2 className="text-[16px] font-semibold text-[var(--color-text)]">
              {siteContent.waiting.socialHeading}
            </h2>
          </div>
          {activeSocials.length > 0 ? (
            <ul className="flex flex-wrap gap-3 text-[14px]">
              {activeSocials.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-3d-secondary inline-flex min-h-11 items-center gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 font-semibold text-[var(--color-text)]"
                  >
                    <SocialIcon platform={item.platform} />
                    <span>{item.label}</span>
                    <span className="font-normal text-[var(--color-muted)]">
                      ({item.handleText})
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[14px] text-[var(--color-muted)]">
              {siteContent.labels.socialTba}
            </p>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-10 md:space-y-16">
      {authError === "1" ? (
        <AuthErrorBanner
          message={siteContent.auth.callbackError}
          retryLabel={siteContent.auth.retryLabel}
          hint={siteContent.auth.inAppBrowserHint}
          isConfigured={supabaseConfigured}
        />
      ) : null}

      {siteMode === "coming-soon" && isAdmin ? (
        <aside className="flex flex-col justify-between gap-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="text-[14px] font-semibold text-[var(--color-accent)]">
              {siteContent.home.bannerTitle}
            </p>
            <p className="text-[14px] text-[var(--color-muted)]">
              {siteContent.home.bannerText}
            </p>
          </div>
          <form action={adminSignOut}>
            <button
              type="submit"
              className="min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)]"
            >
              {siteContent.labels.adminSignOut}
            </button>
          </form>
        </aside>
      ) : null}

      <section className="card-3d relative overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-10">
        <Image
          src={siteContent.heroImage}
          alt=""
          fill
          sizes="(max-width: 1100px) 100vw, 1100px"
          priority
          aria-hidden="true"
          className="pointer-events-none select-none object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#FAFAF9]/80 dark:bg-[#1C1917]/82"
        />
        <div className="relative z-10 flex items-center justify-between gap-8">
          <div className="max-w-[640px] space-y-4">
            <p className="border-l-2 border-[var(--color-accent)] pl-3 text-[14px] font-semibold text-[var(--color-accent)]">
              {siteContent.edition}
            </p>
            <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-[var(--color-text)] md:text-[40px]">
              {siteContent.eventName}
            </h1>
            <p className="max-w-[60ch] text-[16px] text-[var(--color-muted)]">
              {siteContent.shortIntro}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/events"
                className="btn-3d-primary inline-flex min-h-11 items-center rounded-[6px] bg-[var(--color-accent)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent-text)]"
              >
                {siteContent.home.viewAllEventsLabel}
              </Link>
              <Link
                href="/accommodation"
                className="btn-3d-secondary inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)]"
              >
                {siteContent.home.accommodationHeading}
              </Link>
            </div>
          </div>
          <CrystalCube3D />
        </div>
      </section>

      {infoStrip}

      <section className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-6">
        <Countdown
          targetIso={siteContent.startDateIso}
          heading={siteContent.waiting.countdownHeading}
          liveMessage={siteContent.waiting.liveMessage}
          tbaNote={siteContent.waiting.tbaCountdownNote}
          labels={{
            days: siteContent.waiting.days,
            hours: siteContent.waiting.hours,
            minutes: siteContent.waiting.minutes,
            seconds: siteContent.waiting.seconds,
          }}
        />
      </section>

      <section className="space-y-5 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--color-border)] pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="section-index">
                01
              </span>
              <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
                {siteContent.home.eventsHeading}
              </h2>
            </div>
            <p className="text-[14px] text-[var(--color-muted)]">
              {siteContent.home.eventsNote}
            </p>
          </div>
          <Link
            href="/events"
            className="btn-3d-secondary inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent)]"
          >
            {siteContent.home.viewAllEventsLabel} →
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {eventsContent.items.map((event) => (
            <EventCard
              key={event.slug}
              event={event}
              linkLabel={eventsContent.cardLinkLabel}
            />
          ))}
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2">
        <TiltCard>
          <div className="card-3d flex h-full flex-col justify-between space-y-4 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
                  {siteContent.home.aboutHeading}
                </h2>
                <span aria-hidden="true" className="section-index">
                  02
                </span>
              </div>
              <p className="text-[14px] text-[var(--color-muted)]">
                {siteContent.organiser} · {siteContent.college}
              </p>
            </div>
            <div>
              <Link
                href="/about"
                className="btn-3d-secondary inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent)]"
              >
                {siteContent.home.aboutLinkLabel} →
              </Link>
            </div>
          </div>
        </TiltCard>

        <TiltCard>
          <div className="card-3d flex h-full flex-col justify-between space-y-4 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
                  {siteContent.home.accommodationHeading}
                </h2>
                <span aria-hidden="true" className="section-index">
                  03
                </span>
              </div>
              <p className="text-[14px] text-[var(--color-muted)]">
                {siteContent.home.accommodationSummary}
              </p>
            </div>
            <div>
              <Link
                href="/accommodation"
                className="btn-3d-secondary inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent)]"
              >
                {siteContent.home.accommodationLinkLabel} →
              </Link>
            </div>
          </div>
        </TiltCard>
      </section>

      <section className="card-3d flex flex-wrap items-center justify-between gap-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="section-index">
              04
            </span>
            <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
              {siteContent.home.sponsorsHeading}
            </h2>
          </div>
          <p className="text-[14px] text-[var(--color-muted)]">
            {siteContent.home.sponsorsValue}
          </p>
        </div>
        <Link
          href="/sponsors"
          className="btn-3d-secondary inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent)]"
        >
          {siteContent.home.sponsorsLinkLabel} →
        </Link>
      </section>
    </div>
  );
}
