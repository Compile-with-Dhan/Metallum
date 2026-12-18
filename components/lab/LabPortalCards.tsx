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
        className="pointer-events-none absolute left-3 top-3 h-2.5 w-2.5 border-l border-t border-[#e2b870]/60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-3 h-2.5 w-2.5 border-r border-t border-[#e2b870]/60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-3 h-2.5 w-2.5 border-b border-l border-[#e2b870]/60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 h-2.5 w-2.5 border-b border-r border-[#e2b870]/60"
      />
    </>
  );
}

function PortalCardsGrid({
  events,
  onOpenPanel,
  animatedDesktop = false,
}: {
  events: EventItem[];
  onOpenPanel: (panelId: PanelId) => void;
  animatedDesktop?: boolean;
}) {
  const featuredEvents = events.slice(0, 2);

  return (
    <div className="grid w-full max-w-[1040px] grid-cols-1 gap-4 lg:grid-cols-[1fr_1.22fr_1fr] lg:items-center lg:gap-5">
      <article
        style={
          animatedDesktop
            ? { transform: "translate3d(0, var(--lab-card-stagger-left, 0px), 0)" }
            : undefined
        }
        className="lab-ornate-card-frame will-change-transform"
      >
        <div className="lab-ornate-card-inner relative flex min-h-[290px] flex-col justify-between gap-4 p-5 sm:p-6 lg:min-h-[340px]">
          <CardCornerNotches />
          <div className="space-y-3">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#e2b870]">
              BASE CAMP // STAY
            </p>
            <h2 className="font-display text-[30px] font-bold uppercase leading-[0.95] text-[var(--color-text)] sm:text-[34px]">
              Accommodation
            </h2>
            <p className="text-[14px] leading-relaxed text-[var(--color-muted)]">
              Campus stay guidance, check-in schedules, and direct request portal for visiting metallurgists and teams.
            </p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => onOpenPanel("accommodation")}
              className="lab-gold-cta inline-flex min-h-11 w-full items-center justify-center px-5 py-2.5 font-mono text-[12px] font-bold uppercase tracking-[0.14em] transition-opacity hover:opacity-90"
            >
              VIEW STAY
            </button>
          </div>
        </div>
      </article>

      <article
        style={
          animatedDesktop
            ? {
                transform:
                  "translate3d(0, var(--lab-card-stagger-center, 0px), 0)",
              }
            : undefined
        }
        className="lab-ornate-card-frame will-change-transform"
      >
        <div className="lab-ornate-card-inner relative flex min-h-[340px] flex-col justify-between gap-4 p-5 sm:p-6 lg:min-h-[410px]">
          <CardCornerNotches />
          <div className="space-y-2.5 text-center">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e2b870]">
              IIEST SHIBPUR // EDITION VIII
            </p>
            <h2 className="lab-hero-emblem-title font-display text-[34px] font-bold uppercase leading-[0.92] sm:text-[40px]">
              METALLUM 8.0
            </h2>
            <p className="text-[13px] leading-relaxed text-[var(--color-muted)]">
              Annual Technical Fest of the Department of Metallurgy and Materials Engineering.
            </p>
          </div>

          {featuredEvents.length > 0 ? (
            <div className="grid grid-cols-2 gap-2.5">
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
                        sizes="(max-width: 1024px) 45vw, 220px"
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

          <div className="pt-1">
            <button
              type="button"
              onClick={() => onOpenPanel("about")}
              className="lab-bronze-pill inline-flex min-h-11 w-full items-center justify-center px-5 py-2 font-mono text-[12px] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
            >
              EXPLORE
            </button>
          </div>
        </div>
      </article>

      <article
        style={
          animatedDesktop
            ? { transform: "translate3d(0, var(--lab-card-stagger-right, 0px), 0)" }
            : undefined
        }
        className="lab-ornate-card-frame will-change-transform"
      >
        <div className="lab-ornate-card-inner relative flex min-h-[290px] flex-col justify-between gap-4 p-5 sm:p-6 lg:min-h-[340px]">
          <CardCornerNotches />
          <div className="space-y-3">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#e2b870]">
              QUESTS // ALL COMPETITIONS
            </p>
            <h2 className="font-display text-[30px] font-bold uppercase leading-[0.95] text-[var(--color-text)] sm:text-[34px]">
              MORE EVENTS
            </h2>
            <p className="text-[14px] leading-relaxed text-[var(--color-muted)]">
              Explore {events.length} Active Quests spanning flagship metallurgical challenges, engineering design, quizzes, and esports tracks.
            </p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => onOpenPanel("events")}
              className="lab-gold-cta inline-flex min-h-11 w-full items-center justify-center px-5 py-2.5 font-mono text-[12px] font-bold uppercase tracking-[0.14em] transition-opacity hover:opacity-90"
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
    <>
      <section
        aria-label="Portal showcase cards"
        style={{
          opacity: activePanel === null ? "var(--lab-cards-op, 0)" : "0",
          transform: "translate3d(0, var(--lab-cards-y, 110vh), 0)",
        }}
        className={
          interactive && activePanel === null
            ? "pointer-events-auto fixed inset-0 z-20 hidden items-center justify-center px-28 will-change-transform lg:flex"
            : "pointer-events-none fixed inset-0 z-20 hidden items-center justify-center px-28 will-change-transform lg:flex"
        }
      >
        <PortalCardsGrid
          events={events}
          onOpenPanel={onOpenPanel}
          animatedDesktop
        />
      </section>

      <section
        aria-label="Portal showcase cards"
        className="relative z-20 w-full min-w-0 bg-[var(--color-bg)] px-4 py-10 lg:hidden"
      >
        <PortalCardsGrid events={events} onOpenPanel={onOpenPanel} />
      </section>
    </>
  );
}
