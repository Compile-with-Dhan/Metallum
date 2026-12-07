import Image from "next/image";
import Link from "next/link";
import { adminSignOut } from "@/app/actions/admin-auth";
import { AuthErrorBanner } from "@/components/AuthErrorBanner";
import { Countdown } from "@/components/Countdown";
import { EventCard } from "@/components/EventCard";
import { SocialIcon } from "@/components/SocialIcon";
import { eventsContent } from "@/content/events";
import { merchContent } from "@/content/merch";
import { siteContent } from "@/content/site";
import { sponsorsContent } from "@/content/sponsors";
import { teamContent } from "@/content/team";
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
  const mainEvents = eventsContent.items.filter(
    (item) => item.category === "Main Events"
  );
  const preEvents = eventsContent.items.filter(
    (item) => item.category === "Pre-Events"
  );
  const featuredMerch = merchContent.items[0];
  const permittedSponsors = sponsorsContent.items.filter(
    (item) => item.permitted
  );
  const publishedMembers = teamContent.members.filter(
    (item) => item.consentToPublish
  );

  const infoStrip = (
    <div className="grid divide-y divide-[var(--color-border)] rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      <div className="p-4">
        <p className="font-mono text-[12px] text-[var(--color-muted)]">
          01 / {siteContent.labels.dates.toUpperCase()}
        </p>
        <p className="mt-1.5 font-mono text-[14px] font-semibold tabular-nums text-[var(--color-text)]">
          {siteContent.dateRangeDisplay}
        </p>
      </div>
      <div className="p-4">
        <p className="font-mono text-[12px] text-[var(--color-muted)]">
          02 / {siteContent.labels.venue.toUpperCase()}
        </p>
        <p className="mt-1.5 text-[14px] font-semibold text-[var(--color-text)]">
          {siteContent.venue}
        </p>
      </div>
      <div className="p-4">
        <p className="font-mono text-[12px] text-[var(--color-muted)]">
          03 / {siteContent.labels.eventsCount.toUpperCase()}
        </p>
        <p className="mt-1.5 font-mono text-[14px] font-semibold tabular-nums text-[var(--color-text)]">
          {eventsContent.items.length}
        </p>
      </div>
    </div>
  );

  if (isComingSoonPublic) {
    return (
      <div className="space-y-10 md:space-y-12">
          {authError === "1" ? (
            <AuthErrorBanner
              message={siteContent.auth.callbackError}
              retryLabel={siteContent.auth.retryLabel}
              hint={siteContent.auth.inAppBrowserHint}
              isConfigured={supabaseConfigured}
            />
          ) : null}

          <section
            id="home"
            className="flex min-h-[78vh] flex-col justify-between gap-8 pt-6"
          >
            <div className="max-w-[680px] space-y-4">
              <p className="font-mono text-[12px] font-semibold tracking-wider text-[var(--color-accent)]">
                01 / {siteContent.waiting.statusBadge.toUpperCase()} ·{" "}
                {siteContent.edition.toUpperCase()}
              </p>
              <h1 className="font-display text-[44px] font-bold uppercase leading-[0.95] tracking-tight text-[var(--color-text)] sm:text-[56px] md:text-[72px]">
                {siteContent.eventName}{" "}
                <span className="text-[var(--color-accent)]">8.0</span>
              </h1>
              <p className="max-w-[60ch] text-[16px] text-[var(--color-muted)]">
                {siteContent.shortIntro}
              </p>
            </div>

            <div className="space-y-6">
              {infoStrip}

              <div className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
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
              </div>

              {activeSocials.length > 0 ? (
                <div className="space-y-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
                  <p className="font-mono text-[12px] font-semibold text-[var(--color-muted)]">
                    {siteContent.waiting.socialHeading.toUpperCase()}
                  </p>
                  <ul className="flex flex-wrap gap-3 text-[14px]">
                    {activeSocials.map((item) => (
                      <li key={item.label}>
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)]"
                        >
                          <SocialIcon platform={item.platform} />
                          <span>{item.label}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </section>
      </div>
    );
  }

  return (
    <div className="space-y-20 md:space-y-28">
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
              <p className="font-mono text-[12px] font-semibold text-[var(--color-accent)]">
                {siteContent.home.bannerTitle}
              </p>
              <p className="text-[14px] text-[var(--color-muted)]">
                {siteContent.home.bannerText}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/admin-login"
                className="inline-flex min-h-11 items-center rounded-[6px] bg-[var(--color-accent)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent-text)] hover:opacity-90"
              >
                {siteContent.home.v4PreviewLabel} →
              </Link>
              <form action={adminSignOut}>
                <button
                  type="submit"
                  className="min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)] hover:border-[var(--color-text)]"
                >
                  {siteContent.labels.adminSignOut}
                </button>
              </form>
            </div>
          </aside>
        ) : null}

        <section
          id="home"
          className="flex min-h-[78vh] flex-col justify-between gap-10 pt-4"
        >
          <div className="max-w-[680px] space-y-5">
            <p className="font-mono text-[12px] font-semibold tracking-wider text-[var(--color-accent)]">
              01 / HOME · {siteContent.edition.toUpperCase()}
            </p>
            <h1 className="font-display text-[44px] font-bold uppercase leading-[0.95] tracking-tight text-[var(--color-text)] sm:text-[56px] md:text-[72px]">
              {siteContent.eventName}{" "}
              <span className="text-[var(--color-accent)]">8.0</span>
            </h1>
            <p className="max-w-[60ch] text-[16px] text-[var(--color-muted)]">
              {siteContent.shortIntro}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/events"
                className="inline-flex min-h-11 items-center rounded-[6px] bg-[var(--color-accent)] px-5 py-2 text-[14px] font-semibold text-[var(--color-accent-text)] hover:opacity-90"
              >
                {siteContent.home.viewAllEventsLabel}
              </Link>
              <Link
                href="/accommodation"
                className="inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2 text-[14px] font-semibold text-[var(--color-text)] hover:border-[var(--color-text)]"
              >
                {siteContent.home.accommodationHeading}
              </Link>
              <Link
                href="/merch"
                className="inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2 text-[14px] font-semibold text-[var(--color-text)] hover:border-[var(--color-text)]"
              >
                {siteContent.home.merchHeading}
              </Link>
            </div>
          </div>

          <div className="space-y-5">
            {infoStrip}
            <div className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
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
            </div>
          </div>
        </section>

        <section
          id="about"
          className="min-h-[65vh] space-y-6 pt-8"
        >
          <div className="space-y-2">
            <p className="font-mono text-[12px] font-semibold tracking-wider text-[var(--color-accent)]">
              02 / ABOUT
            </p>
            <h2 className="font-display text-[36px] font-bold uppercase leading-[0.95] text-[var(--color-text)] md:text-[48px]">
              Department &amp;{" "}
              <span className="text-[var(--color-accent)]">Origin</span>
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="flex flex-col justify-between space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
              <div className="space-y-3">
                <p className="text-[16px] font-semibold text-[var(--color-text)]">
                  {siteContent.organiser} · {siteContent.college}
                </p>
                <p className="text-[14px] text-[var(--color-muted)]">
                  {siteContent.about.intro}
                </p>
              </div>
              <div>
                <Link
                  href="/about"
                  className="inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent)] hover:border-[var(--color-accent)]"
                >
                  {siteContent.home.aboutLinkLabel} →
                </Link>
              </div>
            </div>

            <div className="space-y-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
              <p className="font-mono text-[12px] font-semibold text-[var(--color-accent)]">
                {siteContent.home.participationHeading.toUpperCase()}
              </p>
              <div className="space-y-3">
                {siteContent.home.participationSteps.map((item) => (
                  <div
                    key={item.step}
                    className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-3"
                  >
                    <p className="font-mono text-[12px] font-semibold text-[var(--color-text)]">
                      {item.step} · {item.title}
                    </p>
                    <p className="mt-1 text-[14px] text-[var(--color-muted)]">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {featuredMerch ? (
            <div className="grid items-center gap-6 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 md:grid-cols-[200px_1fr]">
              <div className="relative aspect-square overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)]">
                <Image
                  src={featuredMerch.image}
                  alt={featuredMerch.imageAlt}
                  fill
                  sizes="200px"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-2">
                  <p className="font-mono text-[12px] font-semibold text-[var(--color-accent)]">
                    {featuredMerch.edition.toUpperCase()}
                  </p>
                  <h3 className="text-[20px] font-semibold text-[var(--color-text)]">
                    {featuredMerch.name}
                  </h3>
                  <p className="max-w-[52ch] text-[14px] text-[var(--color-muted)]">
                    {featuredMerch.summary}
                  </p>
                  <p className="font-mono text-[12px] text-[var(--color-muted)]">
                    {merchContent.priceLabel}: {featuredMerch.price} ·{" "}
                    {merchContent.statusLabel}: {featuredMerch.status}
                  </p>
                </div>
                <Link
                  href="/merch"
                  className="inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent)] hover:border-[var(--color-accent)]"
                >
                  {siteContent.home.merchLinkLabel} →
                </Link>
              </div>
            </div>
          ) : null}
        </section>

        <section
          id="events"
          className="space-y-8 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 pt-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-border)] pb-5">
            <div className="space-y-2">
              <p className="font-mono text-[12px] font-semibold tracking-wider text-[var(--color-accent)]">
                03 / EVENTS
              </p>
              <h2 className="font-display text-[36px] font-bold uppercase leading-[0.95] text-[var(--color-text)] md:text-[48px]">
                Event <span className="text-[var(--color-accent)]">Tracks</span>
              </h2>
              <p className="text-[14px] text-[var(--color-muted)]">
                {siteContent.home.eventsNote}
              </p>
            </div>
            <Link
              href="/events"
              className="inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent)] hover:border-[var(--color-accent)]"
            >
              {siteContent.home.viewAllEventsLabel} ({eventsContent.items.length})
              →
            </Link>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-[20px] font-semibold text-[var(--color-text)]">
                {siteContent.home.mainEventsHeading} ({mainEvents.length})
              </h3>
              <p className="text-[14px] text-[var(--color-muted)]">
                {siteContent.home.mainEventsNote}
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {mainEvents.map((event) => (
                <EventCard
                  key={event.slug}
                  event={event}
                  linkLabel={eventsContent.cardLinkLabel}
                />
              ))}
            </div>
          </div>

          <div className="space-y-4 border-t border-[var(--color-border)] pt-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-[20px] font-semibold text-[var(--color-text)]">
                {siteContent.home.preEventsHeading} ({preEvents.length})
              </h3>
              <p className="text-[14px] text-[var(--color-muted)]">
                {siteContent.home.preEventsNote}
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {preEvents.map((event) => (
                <EventCard
                  key={event.slug}
                  event={event}
                  linkLabel={eventsContent.cardLinkLabel}
                />
              ))}
            </div>
          </div>
        </section>

        <section
          id="sponsors"
          className="space-y-5 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-border)] pb-4">
            <div className="space-y-2">
              <p className="font-mono text-[12px] font-semibold tracking-wider text-[var(--color-accent)]">
                04 / SPONSORS
              </p>
              <h2 className="font-display text-[36px] font-bold uppercase leading-[0.95] text-[var(--color-text)] md:text-[48px]">
                Partners &amp;{" "}
                <span className="text-[var(--color-accent)]">Sponsors</span>
              </h2>
            </div>
            <Link
              href="/sponsors"
              className="inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent)] hover:border-[var(--color-accent)]"
            >
              {siteContent.home.sponsorsLinkLabel} →
            </Link>
          </div>

          {permittedSponsors.length > 0 ? (
            <div className="grid gap-4 rounded-[6px] bg-[#E8E6E1] p-5 text-[#0B0D10] sm:grid-cols-2 md:grid-cols-3">
              {permittedSponsors.map((sponsor) => (
                <div
                  key={sponsor.name}
                  className="flex items-center justify-between rounded-[6px] border border-[#0B0D10]/15 px-4 py-3"
                >
                  <span className="font-semibold">{sponsor.name}</span>
                  <span className="font-mono text-[12px]">{sponsor.tier}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
              <p className="text-[14px] text-[var(--color-muted)]">
                {sponsorsContent.emptyMessage} ·{" "}
                {sponsorsContent.contactEmailLabel}:{" "}
                {sponsorsContent.contactEmail}
              </p>
            </div>
          )}
        </section>

        <section
          id="team"
          className="space-y-5 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-border)] pb-4">
            <div className="space-y-2">
              <p className="font-mono text-[12px] font-semibold tracking-wider text-[var(--color-accent)]">
                05 / TEAM
              </p>
              <h2 className="font-display text-[36px] font-bold uppercase leading-[0.95] text-[var(--color-text)] md:text-[48px]">
                Organising{" "}
                <span className="text-[var(--color-accent)]">Team</span>
              </h2>
              <p className="text-[14px] text-[var(--color-muted)]">
                {teamContent.intro}
              </p>
            </div>
            <Link
              href="/team"
              className="inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent)] hover:border-[var(--color-accent)]"
            >
              {teamContent.heading} →
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {teamContent.groups.map((group) => {
              const members = publishedMembers.filter(
                (member) => member.group === group.id
              );
              return (
                <div
                  key={group.id}
                  className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
                >
                  <p className="text-[16px] font-semibold text-[var(--color-text)]">
                    {group.title}
                  </p>
                  {members.length > 0 ? (
                    <ul className="mt-2 space-y-1 text-[14px] text-[var(--color-muted)]">
                      {members.map((m) => (
                        <li key={m.name}>
                          {m.name} — {m.role}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-[14px] text-[var(--color-muted)]">
                      {group.emptyMessage}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section
          id="stay"
          className="space-y-6 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-border)] pb-4">
            <div className="space-y-2">
              <p className="font-mono text-[12px] font-semibold tracking-wider text-[var(--color-accent)]">
                06 / STAY &amp; CONTACT
              </p>
              <h2 className="font-display text-[36px] font-bold uppercase leading-[0.95] text-[var(--color-text)] md:text-[48px]">
                Stay &amp;{" "}
                <span className="text-[var(--color-accent)]">Campus</span>
              </h2>
            </div>
            <Link
              href="/accommodation"
              className="inline-flex min-h-11 items-center rounded-[6px] bg-[var(--color-accent)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent-text)] hover:opacity-90"
            >
              {siteContent.home.accommodationLinkLabel} →
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
              <p className="text-[16px] font-semibold text-[var(--color-text)]">
                {siteContent.home.accommodationHeading}
              </p>
              <p className="text-[14px] text-[var(--color-muted)]">
                {siteContent.home.accommodationSummary}
              </p>
            </div>
            <div className="space-y-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
              <p className="text-[16px] font-semibold text-[var(--color-text)]">
                {siteContent.home.scheduleHeading}
              </p>
              <p className="text-[14px] text-[var(--color-muted)]">
                {siteContent.home.scheduleValue}
              </p>
            </div>
          </div>

          {activeSocials.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {activeSocials.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)]"
                >
                  <SocialIcon platform={item.platform} />
                  <span>{item.label}</span>
                </a>
              ))}
            </div>
          ) : null}
        </section>
    </div>
  );
}
