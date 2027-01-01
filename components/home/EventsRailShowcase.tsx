"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { EventCard } from "@/components/EventCard";
import type { EventItem } from "@/content/events";

interface EventsRailShowcaseProps {
  events: EventItem[];
  cardLinkLabel: string;
}

export function EventsRailShowcase({
  events,
  cardLinkLabel,
}: EventsRailShowcaseProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const [desktopMotion, setDesktopMotion] = useState(false);

  useEffect(() => {
    const mqDesktop = window.matchMedia("(min-width: 1024px)");
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    function sync() {
      setDesktopMotion(mqDesktop.matches && !mqReduced.matches);
    }

    sync();
    mqDesktop.addEventListener("change", sync);
    mqReduced.addEventListener("change", sync);
    return () => {
      mqDesktop.removeEventListener("change", sync);
      mqReduced.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!desktopMotion || events.length === 0) return;

    const section = sectionRef.current;
    if (!section) return;

    const total = events.length;
    let rafId = 0;

    function update() {
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const maxScroll = Math.max(1, section.offsetHeight - window.innerHeight);
      const raw = Math.min(Math.max(-rect.top / maxScroll, 0), 1);

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${raw.toFixed(4)})`;
      }

      const activeFloat = raw * Math.max(1, total - 1);

      for (let i = 0; i < total; i += 1) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const delta = i - activeFloat;
        const abs = Math.abs(delta);
        const tx = delta * 310;
        const tz = -Math.min(abs * 140, 480);
        const rotY = Math.max(-32, Math.min(32, delta * -14));
        const scale = Math.max(0.76, 1 - abs * 0.08);
        const opacity = abs > 3.2 ? 0 : Math.max(0.22, 1 - abs * 0.24);
        el.style.transform = `translate3d(${tx.toFixed(1)}px, 0, ${tz.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(Math.round(50 - abs * 10));
        el.style.pointerEvents = abs < 2.2 ? "auto" : "none";
      }
    }

    function onScroll() {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        update();
      });
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [desktopMotion, events]);

  if (!desktopMotion) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {events.slice(0, 6).map((event) => (
          <EventCard
            key={event.slug}
            event={event}
            questCode={event.questCode}
            linkLabel={cardLinkLabel}
          />
        ))}
      </div>
    );
  }

  return (
    <div ref={sectionRef} className="relative h-[220vh]">
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden pt-16">
        <div
          className="relative flex h-[430px] w-full items-center justify-center"
          style={{ perspective: "1300px" }}
        >
          <div
            className="relative h-[390px] w-[290px]"
            style={{ transformStyle: "preserve-3d" }}
          >
            {events.map((event, idx) => {
              const hasPoster = event.image.trim().length > 0;
              const isExternalOrSvg =
                event.image.endsWith(".svg") || !event.image.startsWith("/");
              const tag =
                event.category === "Main Events" ? "Main Event" : "Pre-Event";

              return (
                <Link
                  key={event.slug}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  href={`/events/${event.slug}`}
                  className="glass-panel group absolute inset-0 flex h-full w-full flex-col overflow-hidden rounded-3xl border border-[var(--color-border)] will-change-transform hover:border-[var(--color-border-strong)]"
                >
                  <div
                    className={
                      isExternalOrSvg && event.image.endsWith(".svg")
                        ? "relative flex-1 overflow-hidden bg-[#f5f5f4]"
                        : "relative flex-1 overflow-hidden bg-[#07070a]"
                    }
                  >
                    {hasPoster ? (
                      <Image
                        src={event.image}
                        alt={event.imageAlt || event.name}
                        fill
                        sizes="290px"
                        unoptimized={isExternalOrSvg}
                        className={
                          event.imageFit === "contain" ||
                          (isExternalOrSvg && event.image.endsWith(".svg"))
                            ? "object-contain p-3 pb-24 transition-transform duration-300 group-hover:scale-105"
                            : "object-cover transition-transform duration-300 group-hover:scale-105"
                        }
                      />
                    ) : null}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(5,5,7,0.96)_14%,rgba(5,5,7,0.58)_38%,transparent_66%)]"
                    />
                    <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-[#09090d]/90 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white">
                      {tag}
                    </span>
                    <span className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#09090d]/90 text-white">
                      ↗
                    </span>
                    <div className="absolute inset-x-4 bottom-4 space-y-1">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#ff853d]">
                        {event.questCode ?? `Q-${String(idx + 1).padStart(2, "0")}`}
                      </p>
                      <h3 className="font-display text-[22px] font-black uppercase leading-tight tracking-[-0.02em] text-white">
                        {event.name}
                      </h3>
                      <p className="font-mono text-[11px] text-neutral-300">
                        {event.dateTime} · {event.fee}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex w-full max-w-[280px] flex-col items-center gap-2">
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/15">
            <div
              ref={progressRef}
              className="h-full w-full origin-left rounded-full bg-[var(--color-accent)] shadow-[0_0_10px_var(--color-accent)]"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--color-muted)]">
            Scroll to browse {events.length} events
          </p>
        </div>
      </div>
    </div>
  );
}
