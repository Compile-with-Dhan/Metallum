"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthErrorBanner } from "@/components/AuthErrorBanner";
import { Countdown } from "@/components/Countdown";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import {
  SOCIAL_BRAND_HOVER_CLASS,
  SOCIAL_BULGE_BASE_CLASS,
  SocialIcon,
} from "@/components/SocialIcon";
import { CountUp } from "@/components/effects/CountUp";
import { HangingFrame } from "@/components/effects/HangingFrame";
import { LiquidPillButton } from "@/components/effects/LiquidPillButton";
import { MarqueeStrip, type MarqueeItem } from "@/components/effects/MarqueeStrip";
import { Reveal } from "@/components/effects/Reveal";
import { SpotlightCard } from "@/components/effects/SpotlightCard";
import { eventsContent, type EventItem } from "@/content/events";
import { ACCOMMODATION_COMING_SOON, siteContent } from "@/content/site";
import { socialContent } from "@/content/social";
import {
  fetchClientAuthMe,
  subscribeClientAuthChange,
} from "@/lib/auth-me-client";
import type { LiveSponsorsConfig, LiveTeamConfig } from "@/lib/admin-types";
import { getBrochureDownloadUrl, isSafeBrochureUrl } from "@/lib/validation";
import { EventsRailShowcase } from "./EventsRailShowcase";
import { HeroShardShowcase } from "./HeroShardShowcase";

interface HomeShowcaseProps {
  supabaseConfigured: boolean;
  events: EventItem[];
  sponsors: LiveSponsorsConfig;
  team: LiveTeamConfig;
}

const PANEL_REDIRECT_MAP: Record<string, string> = {
  about: "/about",
  events: "/events",
  sponsors: "/sponsors",
  team: "/team",
  accommodation: "/accommodation",
};

const DISCIPLINE_ITEMS: MarqueeItem[] = [
  { code: "MT", label: "Physical Metallurgy" },
  { code: "MS", label: "Materials Science" },
  { code: "ND", label: "Microscopy & Testing" },
  { code: "AI", label: "Coding & Analytics" },
  { code: "ST", label: "Startup Pitching" },
  { code: "QZ", label: "Technical Quizzing" },
  { code: "PL", label: "Mock Placements" },
  { code: "ES", label: "Esports Arena" },
];

export function HomeShowcase({
  supabaseConfigured,
  events,
  sponsors,
  team,
}: HomeShowcaseProps) {
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);
  const [authBannerMode, setAuthBannerMode] = useState<
    "authError" | "authRequired" | null
  >(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const panel = params.get("panel")?.trim().toLowerCase();
    if (panel && PANEL_REDIRECT_MAP[panel]) {
      router.replace(PANEL_REDIRECT_MAP[panel]);
      return;
    }

    const authError = params.get("authError");
    const authParam = params.get("auth");
    if (authError === "1" || authParam === "required") {
      const rafId = window.requestAnimationFrame(() => {
        setAuthBannerMode(authError === "1" ? "authError" : "authRequired");
      });
      return () => window.cancelAnimationFrame(rafId);
    }
  }, [router]);

  useEffect(() => {
    if (!supabaseConfigured) return;

    const controller = new AbortController();
    let active = true;

    void fetchClientAuthMe(controller.signal).then((me) => {
      if (!active || controller.signal.aborted) return;
      setSignedIn(me.signedIn);
    });

    const unsubscribe = subscribeClientAuthChange(() => {
      void fetchClientAuthMe().then((me) => {
        if (!active) return;
        setSignedIn(me.signedIn);
      });
    });

    return () => {
      active = false;
      controller.abort();
      unsubscribe();
    };
  }, [supabaseConfigured]);

  const eventMarqueeItems: MarqueeItem[] = events.map((event, idx) => ({
    code: event.questCode ?? `Q${String(idx + 1).padStart(2, "0")}`,
    label: event.name,
  }));

  const safeBrochureUrl =
    sponsors.brochureLink.trim().length > 0 &&
    isSafeBrochureUrl(sponsors.brochureLink.trim())
      ? sponsors.brochureLink.trim()
      : "";
  const brochureDownloadUrl = getBrochureDownloadUrl(safeBrochureUrl);
  const publishedTeamCount = team.members.filter((m) => m.consentToPublish).length;
  const activeSocials = socialContent.links.filter(
    (item) => item.href.trim().length > 0
  );

  return (
    <div className="relative z-10 w-full">
      {authBannerMode ? (
        <div className="mx-auto max-w-[1220px] px-4 pt-24 sm:px-6">
          <AuthErrorBanner
            message={
              authBannerMode === "authError"
                ? siteContent.auth.callbackError
                : siteContent.auth.signInRequired
            }
            retryLabel={
              authBannerMode === "authError"
                ? siteContent.auth.retryLabel
                : siteContent.labels.signIn
            }
            hint={siteContent.auth.inAppBrowserHint}
            isConfigured={supabaseConfigured}
          />
        </div>
      ) : null}

      <section
        id="hero"
        className="mx-auto flex min-h-[100svh] max-w-[1220px] items-center px-4 pb-16 pt-24 sm:px-6 lg:pb-20 lg:pt-28"
      >
        <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="order-2 min-w-0 space-y-6 lg:order-1 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/80 px-3.5 py-1.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-[var(--color-accent)] shadow-[0_0_8px_var(--color-accent)]"
              />
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)] sm:text-[12px]">
                {siteContent.dateRangeDisplay} · {siteContent.college}
              </p>
            </div>

            <div className="space-y-3">
              <h1 className="editorial-heading text-[clamp(2.85rem,7.2vw,5.75rem)]">
                {siteContent.eventName}
                <span className="text-[var(--color-accent)]">.</span>
              </h1>
              <p className="text-[15px] font-bold uppercase tracking-[0.12em] text-[var(--color-text)] sm:text-[18px]">
                8th Edition <span className="text-[var(--color-accent)]">/</span>{" "}
                Metallurgy &amp; Materials Engineering
              </p>
              <p className="max-w-[540px] text-[15px] leading-relaxed text-[var(--color-muted)] sm:text-[17px]">
                {siteContent.shortIntro}
              </p>
            </div>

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

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <LiquidPillButton href="/events">
                <span className="text-[13px] font-semibold uppercase tracking-[0.22em]">
                  View Events
                </span>
                <span aria-hidden="true" className="glass-pill-cta-arrow">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14M13 5l7 7-7 7" />
                  </svg>
                </span>
              </LiquidPillButton>

              {supabaseConfigured ? (
                signedIn ? (
                  <Link
                    href="/profile"
                    className="btn-3d-secondary inline-flex min-h-[52px] items-center rounded-full px-6 py-2.5 text-[13px] font-bold uppercase tracking-[0.12em]"
                  >
                    {siteContent.stage.myProfileLabel}
                  </Link>
                ) : (
                  <GoogleSignInButton
                    label={siteContent.stage.signInStageLabel}
                    nextPath="/profile"
                    variant="stage"
                  />
                )
              ) : (
                <span className="font-mono text-[12px] uppercase tracking-wider text-[var(--color-muted)]">
                  {siteContent.stage.registrationPending}
                </span>
              )}
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-5">
            <HeroShardShowcase />
          </div>
        </div>
      </section>

      <section id="stats" className="mx-auto max-w-[1220px] px-4 py-12 sm:px-6">
        <Reveal>
          <p className="mb-4 text-center font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--color-muted)]">
            At a glance
          </p>
          <div className="glass-panel grid grid-cols-1 divide-y divide-[var(--color-border)] overflow-hidden rounded-3xl sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <SpotlightCard bare className="px-6 py-8 text-center">
              <p className="font-display text-[clamp(2.8rem,5vw,4.25rem)] font-black leading-none tracking-[-0.04em] text-[var(--color-text)]">
                <CountUp value={8} suffix="th" />
              </p>
              <span
                aria-hidden="true"
                className="mx-auto my-3 block h-[3px] w-9 rounded-full bg-[var(--color-accent)] shadow-[0_0_10px_var(--color-accent)]"
              />
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
                Edition at IIEST Shibpur
              </p>
            </SpotlightCard>
            <SpotlightCard bare className="px-6 py-8 text-center">
              <p className="font-display text-[clamp(2.8rem,5vw,4.25rem)] font-black leading-none tracking-[-0.04em] text-[var(--color-text)]">
                <CountUp value={events.length} />
              </p>
              <span
                aria-hidden="true"
                className="mx-auto my-3 block h-[3px] w-9 rounded-full bg-[var(--color-accent)] shadow-[0_0_10px_var(--color-accent)]"
              />
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
                Events &amp; Pre-Events
              </p>
            </SpotlightCard>
            <SpotlightCard bare className="px-6 py-8 text-center">
              <p className="font-display text-[clamp(2.8rem,5vw,4.25rem)] font-black leading-none tracking-[-0.04em] text-[var(--color-text)]">
                12 FEB
              </p>
              <span
                aria-hidden="true"
                className="mx-auto my-3 block h-[3px] w-9 rounded-full bg-[var(--color-accent)] shadow-[0_0_10px_var(--color-accent)]"
              />
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]">
                Launch Date · 2027
              </p>
            </SpotlightCard>
          </div>
        </Reveal>
      </section>

      <section
        id="events"
        className="border-t border-[var(--color-border)]/70 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
          <Reveal className="mb-12 flex flex-col items-center space-y-3 text-center">
            <p className="editorial-eyebrow">Featured Lineup</p>
            <h2 className="editorial-heading text-[clamp(2.5rem,6vw,4.5rem)]">
              Events<span className="text-[var(--color-accent)]">.</span>
            </h2>
            <span aria-hidden="true" className="editorial-bar" />
            <p className="max-w-[560px] text-[15px] text-[var(--color-muted)]">
              {eventsContent.intro}
            </p>
            <Link
              href="/events"
              className="btn-3d-secondary mt-2 inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-[12px] font-bold uppercase tracking-[0.14em]"
            >
              <span>{siteContent.home.viewAllEventsLabel}</span>
              <span aria-hidden="true" className="text-[var(--color-accent)]">
                ↗
              </span>
            </Link>
          </Reveal>

          <EventsRailShowcase
            events={events}
            cardLinkLabel={eventsContent.cardLinkLabel}
          />
        </div>
      </section>

      <section
        id="about"
        className="border-t border-[var(--color-border)]/70 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <Reveal className="space-y-6 lg:col-span-7">
              <div className="space-y-3">
                <p className="editorial-eyebrow">The Department &amp; Fest</p>
                <h2 className="editorial-heading text-[clamp(2.5rem,6vw,4.5rem)]">
                  About Metallum
                  <span className="text-[var(--color-accent)]">.</span>
                </h2>
              </div>

              <SpotlightCard className="p-6 sm:p-8">
                <div className="space-y-6">
                  <span className="inline-flex items-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-accent)]/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
                    {siteContent.about.openBadge}
                  </span>
                  <p className="text-[17px] leading-relaxed text-[var(--color-text)] sm:text-[20px]">
                    {siteContent.shortIntro}
                  </p>
                  <div className="space-y-2.5">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
                      Organised By
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <span className="glass-chip rounded-full px-3.5 py-1.5 text-[13px] font-semibold text-[var(--color-text)]">
                        {siteContent.organiser}
                      </span>
                      <span className="glass-chip rounded-full px-3.5 py-1.5 text-[13px] font-semibold text-[var(--color-text)]">
                        {siteContent.college}
                      </span>
                    </div>
                  </div>
                  <div className="pt-1">
                    <Link
                      href="/about"
                      className="btn-3d-secondary inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-[12px] font-bold uppercase tracking-[0.14em]"
                    >
                      <span>{siteContent.home.aboutLinkLabel}</span>
                      <span
                        aria-hidden="true"
                        className="text-[var(--color-accent)]"
                      >
                        →
                      </span>
                    </Link>
                  </div>
                </div>
              </SpotlightCard>
            </Reveal>

            <Reveal delayMs={120} className="lg:col-span-5">
              <HangingFrame
                imageSrc="/images/metallum-2027-logo.webp"
                imageAlt="Metallum 2027"
                title="Metallum 8.0"
                subtitle="IIEST Shibpur"
                hint="Drag or swipe the frame"
              />
            </Reveal>
          </div>
        </div>
      </section>

      <section
        id="tracks"
        className="border-t border-[var(--color-border)]/70 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[960px] px-4 sm:px-6">
          <Reveal className="mb-12 flex flex-col items-center space-y-3 text-center">
            <p className="editorial-eyebrow">What To Expect</p>
            <h2 className="editorial-heading text-[clamp(2.5rem,6vw,4.25rem)]">
              Tracks<span className="text-[var(--color-accent)]">.</span>
            </h2>
            <span aria-hidden="true" className="editorial-bar" />
          </Reveal>

          <ul className="grid-focus space-y-4">
            {siteContent.about.pillars.map((pillar, idx) => (
              <li key={pillar.code}>
                <Reveal delayMs={idx * 70}>
                  <Link href="/events" className="group block">
                    <SpotlightCard className="p-5 sm:p-6">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-start gap-4 sm:items-center">
                          <span className="glass-chip inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-mono text-[13px] font-bold tabular-nums text-[var(--color-accent)]">
                            {pillar.code}
                          </span>
                          <div className="min-w-0 space-y-1">
                            <h3 className="font-display text-[20px] font-bold tracking-[-0.01em] text-[var(--color-text)] transition-colors group-hover:text-[var(--color-accent)] sm:text-[22px]">
                              {pillar.title}
                            </h3>
                            <p className="max-w-[56ch] text-[14px] text-[var(--color-muted)]">
                              {pillar.description}
                            </p>
                          </div>
                        </div>
                        <span
                          aria-hidden="true"
                          className="glass-chip inline-flex h-10 w-10 shrink-0 items-center justify-center self-end rounded-full text-[var(--color-text)] transition-colors group-hover:border-[var(--color-accent)] group-hover:bg-[var(--color-accent)] group-hover:text-[var(--color-accent-text)] sm:self-center"
                        >
                          ↗
                        </span>
                      </div>
                    </SpotlightCard>
                  </Link>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="sponsors"
        className="border-t border-[var(--color-border)]/70 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1220px] space-y-10 px-4 sm:px-6">
          <Reveal className="flex flex-col items-center space-y-3 text-center">
            <p className="editorial-eyebrow">Ecosystem &amp; Partners</p>
            <h2 className="editorial-heading text-[clamp(2.5rem,6vw,4.25rem)]">
              Sponsors<span className="text-[var(--color-accent)]">.</span>
            </h2>
            <span aria-hidden="true" className="editorial-bar" />
          </Reveal>

          <div className="space-y-3">
            <MarqueeStrip items={DISCIPLINE_ITEMS} />
            <MarqueeStrip items={eventMarqueeItems} reverse />
          </div>

          {sponsors.pastSponsorsImage ? (
            <Reveal>
              <div className="glass-panel mx-auto max-w-[820px] rounded-3xl p-4 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-[22px] font-bold uppercase tracking-[-0.01em] text-[var(--color-text)]">
                      {sponsors.pastSponsorsHeading}
                    </h3>
                    <p className="text-[14px] text-[var(--color-muted)]">
                      {sponsors.pastSponsorsIntro}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href="/sponsors"
                      className="btn-3d-secondary inline-flex min-h-10 items-center rounded-full px-4 py-1.5 text-[12px] font-bold uppercase tracking-wider"
                    >
                      All Sponsors
                    </Link>
                    {safeBrochureUrl ? (
                      <a
                        href={brochureDownloadUrl ?? safeBrochureUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="glass-pill-solid inline-flex min-h-10 items-center px-4 py-1.5 text-[12px] font-bold uppercase tracking-wider"
                      >
                        Brochure PDF
                      </a>
                    ) : null}
                  </div>
                </div>
                <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white p-2 sm:p-3">
                  <Image
                    src={sponsors.pastSponsorsImage}
                    alt={sponsors.pastSponsorsImageAlt}
                    width={1080}
                    height={1086}
                    sizes="(max-width: 820px) 100vw, 760px"
                    className="h-auto w-full rounded-xl object-contain"
                  />
                </div>
              </div>
            </Reveal>
          ) : null}
        </div>
      </section>

      <section className="border-t border-[var(--color-border)]/70 py-16 sm:py-20">
        <div className="mx-auto max-w-[1220px] space-y-10 px-4 sm:px-6">
          <div className="grid-focus grid grid-cols-1 gap-5 md:grid-cols-2">
            <Reveal>
              <Link href="/team" className="group block h-full">
                <SpotlightCard className="h-full p-6 sm:p-8">
                  <div className="flex h-full flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <p className="editorial-eyebrow">
                        {publishedTeamCount > 0
                          ? `${publishedTeamCount} Organisers`
                          : "Organising Crew"}
                      </p>
                      <h2 className="editorial-heading text-[32px] sm:text-[40px]">
                        Team<span className="text-[var(--color-accent)]">.</span>
                      </h2>
                      <p className="text-[14px] text-[var(--color-muted)]">
                        Meet the faculty coordinators and student team running{" "}
                        {siteContent.edition}.
                      </p>
                    </div>
                    <span className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                      View Team →
                    </span>
                  </div>
                </SpotlightCard>
              </Link>
            </Reveal>

            <Reveal delayMs={90}>
              <Link href="/accommodation" className="group block h-full">
                <SpotlightCard className="h-full p-6 sm:p-8">
                  <div className="flex h-full flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <p className="editorial-eyebrow">
                        {ACCOMMODATION_COMING_SOON
                          ? siteContent.accommodation.comingSoonBadge
                          : "Campus Stay"}
                      </p>
                      <h2 className="editorial-heading text-[32px] sm:text-[40px]">
                        Stay<span className="text-[var(--color-accent)]">.</span>
                      </h2>
                      <p className="text-[14px] text-[var(--color-muted)]">
                        {ACCOMMODATION_COMING_SOON
                          ? siteContent.accommodation.comingSoonText
                          : siteContent.accommodation.intro}
                      </p>
                    </div>
                    <span className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                      {ACCOMMODATION_COMING_SOON
                        ? `${siteContent.accommodation.comingSoonBadge} →`
                        : "Accommodation Details →"}
                    </span>
                  </div>
                </SpotlightCard>
              </Link>
            </Reveal>
          </div>

          {activeSocials.length > 0 ? (
            <div className="flex flex-wrap items-center justify-center gap-3">
              {activeSocials.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  className={`group inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-accent)] ${SOCIAL_BULGE_BASE_CLASS} ${SOCIAL_BRAND_HOVER_CLASS[item.platform]}`}
                >
                  <SocialIcon platform={item.platform} branded />
                </a>
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
