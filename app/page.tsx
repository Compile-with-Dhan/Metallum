import { adminSignOut } from "@/app/actions/admin-auth";
import { Countdown } from "@/components/Countdown";
import { siteContent } from "@/content/site";
import { getSiteMode } from "@/lib/admin-auth";
import { isAdminAuthenticated } from "@/lib/admin-session";

export default async function HomePage() {
  const siteMode = getSiteMode();
  const isAdmin = await isAdminAuthenticated();
  const isComingSoonPublic = siteMode === "coming-soon" && !isAdmin;

  const activeSocials = siteContent.socialLinks.filter(
    (item) => item.href.trim().length > 0
  );

  if (isComingSoonPublic) {
    return (
      <div className="space-y-10 md:space-y-16">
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

        <section className="space-y-2 border-t border-[var(--color-border)] pt-6">
          <p className="text-[14px] font-semibold text-[var(--color-text)]">
            {siteContent.waiting.socialHeading}
          </p>
          {activeSocials.length > 0 ? (
            <ul className="flex flex-wrap gap-4 text-[14px]">
              {activeSocials.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--color-accent)] underline-offset-4 hover:underline"
                  >
                    {item.label}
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
      {siteMode === "coming-soon" && isAdmin ? (
        <aside className="flex flex-col justify-between gap-4 rounded-[6px] border border-[var(--color-border)] p-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="text-[14px] font-semibold text-[var(--color-accent)]">
              {siteContent.preview.bannerTitle}
            </p>
            <p className="text-[14px] text-[var(--color-muted)]">
              {siteContent.preview.bannerText}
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
        <div className="space-y-1">
          <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
            {siteContent.preview.eventsHeading}
          </h2>
          <p className="text-[14px] text-[var(--color-muted)]">
            {siteContent.preview.eventsNote}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {siteContent.eventHighlights.map((item) => (
            <div
              key={item.slug}
              className="rounded-[6px] border border-[var(--color-border)] p-4"
            >
              <p className="text-[14px] text-[var(--color-accent)]">
                {item.category}
              </p>
              <h3 className="mt-1 text-[16px] font-semibold text-[var(--color-text)]">
                {item.name}
              </h3>
              <p className="mt-1 text-[14px] text-[var(--color-muted)]">
                {item.summary}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-2 border-t border-[var(--color-border)] pt-6">
        <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
          {siteContent.preview.sponsorsHeading}
        </h2>
        <p className="text-[14px] text-[var(--color-muted)]">
          {siteContent.preview.sponsorsValue}
        </p>
      </section>
    </div>
  );
}
