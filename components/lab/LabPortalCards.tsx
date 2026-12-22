"use client";

import Image from "next/image";
import Link from "next/link";
import type { EventItem } from "@/content/events";
import type { PanelId } from "@/lib/scenes";

interface LabPortalCardsProps {
  events: EventItem[];
  activePanel: PanelId | null;
  interactive: boolean;
  onOpenPanel: (panelId: PanelId) => void;
}

function CardCornerNotches() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-2.5 top-2.5 h-2 w-2 border-l border-t border-[#e2b870]/60 lg:left-3 lg:top-3 lg:h-2.5 lg:w-2.5"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 top-2.5 h-2 w-2 border-r border-t border-[#e2b870]/60 lg:right-3 lg:top-3 lg:h-2.5 lg:w-2.5"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 left-2.5 h-2 w-2 border-b border-l border-[#e2b870]/60 lg:bottom-3 lg:left-3 lg:h-2.5 lg:w-2.5"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 right-2.5 h-2 w-2 border-b border-r border-[#e2b870]/60 lg:bottom-3 lg:right-3 lg:h-2.5 lg:w-2.5"
      />
    </>
  );
}

function PortalCardsGrid({
  events,
  onOpenPanel,
}: {
  events: EventItem[];
  onOpenPanel: (panelId: PanelId) => void;
}) {
  const featuredEvents = events.slice(0, 2);

  return (
    <div className="mx-auto grid w-full max-w-[420px] grid-cols-1 gap-2.5 px-4 pt-14 lg:max-w-[1040px] lg:grid-cols-[1fr_1.22fr_1fr] lg:items-center lg:gap-5 lg:px-0 lg:pt-0">
      <article
        style={{
          transform: "translate3d(0, var(--lab-card-stagger-left, 0px), 0)",
        }}
        className="lab-ornate-card-frame will-change-transform"
      >
        <div className="lab-ornate-card-inner relative flex min-h-0 flex-col justify-between gap-2.5 p-3.5 lg:min-h-[340px] lg:gap-4 lg:p-6">
          <CardCornerNotches />
          <div className="space-y-1.5 lg:space-y-3">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e2b870] lg:text-[11px]">
              BASE CAMP // STAY
            </p>
            <h2 className="font-display text-[22px] font-bold uppercase leading-[0.95] text-[var(--color-text)] sm:text-[26px] lg:text-[34px]">
              Accommodation
            </h2>
            <p className="line-clamp-2 text-[12px] leading-snug text-[var(--color-muted)] lg:line-clamp-none lg:text-[14px] lg:leading-relaxed">
              Campus stay guidance, check-in schedules, and direct request portal for visiting metallurgists and teams.
            </p>
          </div>

          <div className="pt-0.5 lg:pt-2">
            <button
              type="button"
              onClick={() => onOpenPanel("accommodation")}
              className="lab-gold-cta inline-flex min-h-11 w-full items-center justify-center px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] transition-opacity hover:opacity-90 lg:px-5 lg:py-2.5 lg:text-[12px]"
            >
              VIEW STAY
            </button>
          </div>
        </div>
      </article>

      <article
        style={{
          transform: "translate3d(0, var(--lab-card-stagger-center, 0px), 0)",
        }}
        className="lab-ornate-card-frame will-change-transform"
      >
        <div className="lab-ornate-card-inner relative flex min-h-0 flex-col justify-between gap-2.5 p-3.5 lg:min-h-[410px] lg:gap-4 lg:p-6">
          <CardCornerNotches />
          <div className="space-y-1.5 text-center lg:space-y-2.5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#e2b870] lg:text-[11px]">
              IIEST SHIBPUR // EDITION VIII
            </p>
            <h2 className="font-display text-[24px] font-bold uppercase leading-[0.92] text-[var(--color-text)] sm:text-[28px] lg:text-[40px]">
              METALLUM 8.0
            </h2>
            <p className="line-clamp-2 text-[12px] leading-snug text-[var(--color-muted)] lg:line-clamp-none lg:text-[13px] lg:leading-relaxed">
              Annual Technical Fest of the Department of Metallurgy and Materials Engineering.
            </p>
          </div>

          {featuredEvents.length > 0 ? (
            <div className="hidden grid-cols-2 gap-2.5 lg:grid">
              {featuredEvents.map((ev) => (
                <Link
                  key={ev.slug}
                  href={`/events/${ev.slug}`}
                  className="group overflow-hidden rounded-[4px] border border-[var(--color-border)] bg-[var(--color-bg)] transition-colors hover:border-[#e2b870]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--color-surface)]">
                    {ev.image ? (
                      <Image
                        src={ev.image}
                        alt={ev.imageAlt}
                        fill
                        sizes="220px"
                        unoptimized={
                          ev.image.endsWith(".svg") ||
                          !ev.image.startsWith("/")
                        }
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-mono text-[11px] text-[var(--color-muted)]">
                        {ev.questCode ?? "QUEST"}
                      </div>
                    )}
                  </div>
                  <p className="truncate border-t border-[var(--color-border)] px-2 py-1.5 text-center font-mono text-[10px] font-semibold uppercase tracking-wide text-[var(--color-text)] group-hover:text-[#e2b870]">
                    {ev.name}
                  </p>
                </Link>
              ))}
            </div>
          ) : null}

          <div className="pt-0.5 lg:pt-1">
            <button
              type="button"
              onClick={() => onOpenPanel("about")}
              className="lab-bronze-pill inline-flex min-h-11 w-full items-center justify-center px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] lg:px-5 lg:text-[12px]"
            >
              EXPLORE
            </button>
          </div>
        </div>
      </article>

      <article
        style={{
          transform: "translate3d(0, var(--lab-card-stagger-right, 0px), 0)",
        }}
        className="lab-ornate-card-frame will-change-transform"
      >
        <div className="lab-ornate-card-inner relative flex min-h-0 flex-col justify-between gap-2.5 p-3.5 lg:min-h-[340px] lg:gap-4 lg:p-6">
          <CardCornerNotches />
          <div className="space-y-1.5 lg:space-y-3">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e2b870] lg:text-[11px]">
              QUESTS // ALL COMPETITIONS
            </p>
            <h2 className="font-display text-[22px] font-bold uppercase leading-[0.95] text-[var(--color-text)] sm:text-[26px] lg:text-[34px]">
              MORE EVENTS
            </h2>
            <p className="line-clamp-2 text-[12px] leading-snug text-[var(--color-muted)] lg:line-clamp-none lg:text-[14px] lg:leading-relaxed">
              Explore {events.length} Active Quests spanning flagship metallurgical challenges, engineering design, quizzes, and esports tracks.
            </p>
          </div>

          <div className="pt-0.5 lg:pt-2">
            <button
              type="button"
              onClick={() => onOpenPanel("events")}
              className="lab-gold-cta inline-flex min-h-11 w-full items-center justify-center px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] transition-opacity hover:opacity-90 lg:px-5 lg:py-2.5 lg:text-[12px]"
            >
              VIEW ALL
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}

export function LabPortalCards({
  events,
  activePanel,
  interactive,
  onOpenPanel,
}: LabPortalCardsProps) {
  return (
    <section
      aria-label="Portal showcase cards"
      style={{
        opacity: activePanel === null ? "var(--lab-cards-op, 0)" : "0",
        transform: "translate3d(0, var(--lab-cards-y, 110vh), 0)",
      }}
      className={
        interactive && activePanel === null
          ? "pointer-events-auto fixed inset-0 z-20 flex items-center justify-center pb-3 will-change-transform lg:px-28 lg:pb-0"
          : "pointer-events-none fixed inset-0 z-20 flex items-center justify-center pb-3 will-change-transform lg:px-28 lg:pb-0"
      }
    >
      <PortalCardsGrid events={events} onOpenPanel={onOpenPanel} />
    </section>
  );
}
