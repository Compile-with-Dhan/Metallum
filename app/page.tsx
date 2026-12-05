import Link from "next/link";
import { adminSignOut } from "@/app/actions/admin-auth";
import { AuthErrorBanner } from "@/components/AuthErrorBanner";
import { Countdown } from "@/components/Countdown";
import { EventCard } from "@/components/EventCard";
import { SocialIcon } from "@/components/SocialIcon";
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

        <section className="space-y-4">
          <p className="inline-block rounded-[6px] border border-[var(--color-border)] px-3 py-1 text-[14px] font-semibold text-[var(--color-accent)]">
            {siteContent.waiting.statusBadge}
          </p>
          <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-[var(--color-text)] md:text-[40px]">
            {siteContent.eventName}
          </h1>
          <p className="max-w-[65ch] text-[16px] text-[var(--color-muted)]">
            {siteContent.shortIntro}
          </p>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-[6px] border border-[var(--color-border)] p-4">
            <p className="text-[14px] font-semibold text-[var(--color-text)]">
              {siteContent.labels.dates}
            </p>
            <p className="mt-1 text-[14px] text-[var(--color-muted)]">
              {siteContent.dateRangeDisplay}
            </p>
          </div>
          <div className="rounded-[6px] border border-[var(--color-border)] p-4">
            <p className="text-[14px] font-semibold text-[var(--color-text)]">
              {siteContent.labels.venue}
            </p>
            <p className="mt-1 text-[14px] text-[var(--color-muted)]">
              {siteContent.venue}
            </p>
          </div>
        </section>

        <section>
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

        <section className="space-y-4 border-t border-[var(--color-border)] pt-6">
          <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
            {siteContent.waiting.eventsPreviewHeading}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {eventsContent.items.map((event) => (
              <div
                key={event.slug}
                className="rounded-[6px] border border-[var(--color-border)] p-4"
              >
                <p className="text-[16px] font-semibold text-[var(--color-text)]">
                  {event.name}
                </p>
                <p className="mt-1 text-[14px] text-[var(--color-muted)]">
                  {event.summary}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3 border-t border-[var(--color-border)] pt-6">
          <h2 className="text-[16px] font-semibold text-[var(--color-text)]">
            {siteContent.waiting.socialHeading}
          </h2>
          {activeSocials.length > 0 ? (
            <ul className="flex flex-wrap gap-3 text-[14px]">
              {activeSocials.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-[6px] border border-[var(--color-border)] px-4 py-2 font-semibold text-[var(--color-text)] hover:border-[var(--color-text)]"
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
        <aside className="flex flex-col justify-between gap-4 rounded-[6px] border border-[var(--color-border)] p-4 sm:flex-row sm:items-center">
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
              className="rounded-[6px] border border-[var(--color-border)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)]"
            >
              {siteContent.labels.adminSignOut}
            </button>
          </form>
        </aside>
      ) : null}

      <section className="space-y-4">
        <p className="text-[14px] font-semibold text-[var(--color-accent)]">
          {siteContent.edition}
        </p>
        <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-[var(--color-text)] md:text-[40px]">
          {siteContent.eventName}
        </h1>
        <p className="max-w-[65ch] text-[16px] text-[var(--color-muted)]">
          {siteContent.shortIntro}
        </p>
        <div className="grid gap-4 pt-2 sm:grid-cols-2">
          <div className="rounded-[6px] border border-[var(--color-border)] p-4">
            <p className="text-[14px] font-semibold text-[var(--color-text)]">
              {siteContent.labels.dates}
            </p>
            <p className="mt-1 text-[14px] text-[var(--color-muted)]">
              {siteContent.dateRangeDisplay}
            </p>
          </div>
          <div className="rounded-[6px] border border-[var(--color-border)] p-4">
            <p className="text-[14px] font-semibold text-[var(--color-text)]">
              {siteContent.labels.venue}
            </p>
            <p className="mt-1 text-[14px] text-[var(--color-muted)]">
              {siteContent.venue}
            </p>
          </div>
        </div>
      </section>

      <section>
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

      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="space-y-1">
            <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
              {siteContent.home.eventsHeading}
            </h2>
            <p className="text-[14px] text-[var(--color-muted)]">
              {siteContent.home.eventsNote}
            </p>
          </div>
          <Link
            href="/events"
            className="text-[14px] font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline"
          >
            {siteContent.home.viewAllEventsLabel}
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {eventsContent.items.map((event) => (
            <EventCard
              key={event.slug}
              event={event}
              linkLabel={eventsContent.cardLinkLabel}
            />
          ))}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 rounded-[6px] border border-[var(--color-border)] p-5">
          <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
            {siteContent.home.aboutHeading}
          </h2>
          <p className="text-[14px] text-[var(--color-muted)]">
            {siteContent.organiser} · {siteContent.college}
          </p>
          <Link
            href="/about"
            className="inline-block pt-1 text-[14px] font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline"
          >
            {siteContent.home.aboutLinkLabel}
          </Link>
        </div>

        <div className="space-y-2 rounded-[6px] border border-[var(--color-border)] p-5">
          <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
            {siteContent.home.accommodationHeading}
          </h2>
          <p className="text-[14px] text-[var(--color-muted)]">
            {siteContent.home.accommodationSummary}
          </p>
          <Link
            href="/accommodation"
            className="inline-block pt-1 text-[14px] font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline"
          >
            {siteContent.home.accommodationLinkLabel}
          </Link>
        </div>
      </section>

      <section className="flex flex-wrap items-baseline justify-between gap-2 border-t border-[var(--color-border)] pt-6">
        <div className="space-y-1">
          <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
            {siteContent.home.sponsorsHeading}
          </h2>
          <p className="text-[14px] text-[var(--color-muted)]">
            {siteContent.home.sponsorsValue}
          </p>
        </div>
        <Link
          href="/sponsors"
          className="text-[14px] font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline"
        >
          {siteContent.home.sponsorsLinkLabel}
        </Link>
      </section>
    </div>
  );
}
