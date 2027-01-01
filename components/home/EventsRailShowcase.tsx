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

const CARD_W = 290;
const CARD_H = 340;
const GRID_COUNT = 6;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(Math.max((x - edge0) / Math.max(0.0001, edge1 - edge0), 0), 1);
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function splineSample(u: number): {
  x: number;
  y: number;
  z: number;
  rotY: number;
  rotX: number;
} {
  const clamped = Math.max(-3.6, Math.min(3.6, u));
  const x = clamped * 295;
  const y = Math.sin(clamped * 0.62) * 34 - clamped * clamped * 6;
  const z = -(clamped * clamped) * 58;
  const dxdt = 295;
  const dzdt = -116 * clamped;
  const rotY = Math.max(-34, Math.min(34, (Math.atan2(dzdt, dxdt) * 180) / Math.PI * 1.15));
  const rotX = Math.max(-10, Math.min(10, Math.cos(clamped * 0.62) * 3.5));
  return { x, y, z, rotY, rotX };
}

export function EventsRailShowcase({
  events,
  cardLinkLabel,
}: EventsRailShowcaseProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const captionRef = useRef<HTMLParagraphElement | null>(null);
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
    const gridTotal = Math.min(total, GRID_COUNT);
    let rafId = 0;

    function update() {
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const maxScroll = Math.max(1, section.offsetHeight - window.innerHeight);
      const raw = Math.min(Math.max(-rect.top / maxScroll, 0), 1);

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${raw.toFixed(4)})`;
      }

      const railP = Math.min(raw / 0.72, 1);
      const morph = smoothstep(0.7, 0.96, raw);
      const activeFloat = railP * Math.max(1, total - 1);

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const maxCardW = Math.min(280, (vw - 140) / 3);
      const maxCardH = Math.min(264, (vh - 210) / 2);
      const gridScale = Math.max(0.56, Math.min(0.84, maxCardW / CARD_W, maxCardH / CARD_H));
      const renderedW = CARD_W * gridScale;
      const renderedH = CARD_H * gridScale;
      const colGap = renderedW + 22;
      const rowGap = renderedH + 20;

      if (captionRef.current) {
        captionRef.current.textContent =
          morph > 0.55
            ? `Showing top ${gridTotal} of ${total} events · Open any card for details`
            : `Scroll along the arc to browse ${total} events`;
      }

      for (let i = 0; i < total; i += 1) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const delta = i - activeFloat;
        const abs = Math.abs(delta);
        const s = splineSample(delta);
        const railScale = Math.max(0.76, 1 - abs * 0.085);
        const railOpacity = abs > 3.25 ? 0 : Math.max(0.24, 1 - abs * 0.23);

        let tx = s.x;
        let ty = s.y;
        let tz = s.z;
        let rotY = s.rotY;
        let rotX = s.rotX;
        let scale = railScale;
        let opacity = railOpacity;
        let zIndex = Math.round(50 - abs * 10);
        let interactive = abs < 2.2;

        if (morph > 0) {
          if (i < gridTotal) {
            const col = i % 3;
            const row = Math.floor(i / 3);
            const gridRows = Math.ceil(gridTotal / 3);
            const gx = (col - 1) * colGap;
            const gy = (row - (gridRows - 1) / 2) * rowGap;
            tx = lerp(s.x, gx, morph);
            ty = lerp(s.y, gy, morph);
            tz = lerp(s.z, 0, morph);
            rotY = lerp(s.rotY, 0, morph);
            rotX = lerp(s.rotX, 0, morph);
            scale = lerp(railScale, gridScale, morph);
            opacity = lerp(railOpacity, 1, morph);
            zIndex = morph > 0.5 ? 20 + i : zIndex;
            interactive = morph > 0.5 ? true : interactive;
          } else {
            tx = lerp(s.x, s.x * 1.15, morph);
            ty = lerp(s.y, s.y + 42, morph);
            tz = lerp(s.z, -240, morph);
            scale = lerp(railScale, railScale * 0.85, morph);
            opacity = lerp(railOpacity, 0, morph);
            interactive = morph < 0.25 && interactive;
          }
        }

        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
        el.style.pointerEvents = interactive ? "auto" : "none";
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
    <div ref={sectionRef} className="relative h-[300vh]">
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden pt-16">
        <div
          className="relative flex w-full flex-1 items-center justify-center"
          style={{ perspective: "1350px" }}
        >
          <div
            className="relative h-[340px] w-[290px]"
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
                      <h3 className="font-display text-[21px] font-black uppercase leading-tight tracking-[-0.02em] text-white">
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

        <div className="mb-6 flex w-full max-w-[360px] flex-col items-center gap-2 px-4">
          <div className="h-[2px] w-full max-w-[260px] overflow-hidden rounded-full bg-white/15">
            <div
              ref={progressRef}
              className="h-full w-full origin-left rounded-full bg-[var(--color-accent)] shadow-[0_0_10px_var(--color-accent)]"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
          <p
            ref={captionRef}
            className="text-center font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-muted)]"
          >
            Scroll along the arc to browse {events.length} events
          </p>
        </div>
      </div>
    </div>
  );
}
