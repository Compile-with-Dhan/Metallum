"use client";

import { useEffect, useRef, useState } from "react";
import { EventCard } from "@/components/EventCard";
import { eventsContent, type EventItem } from "@/content/events";

const CARD = 300;
const FLY_END = 0.76; // scroll share spent flying cards forward
const GRID_END = 0.86; // grid fully formed; the rest pans tall grids
const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

// Pinned showcase: cards fly in from deep space one by one, then settle into a grid.
export function EventsScroll({ events = eventsContent.items }: { events?: EventItem[] }) {
  const [category, setCategory] = useState<string>("All");
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);
  const list = category === "All" ? events : events.filter((e) => e.category === category);
  const n = list.length;

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    const cards = Array.from(stage.children) as HTMLElement[];
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let shown = 0;

    // Shrink tall card content so that it stays inside its square
    const fit = () =>
      cards.forEach((card) => {
        const inner = card.firstElementChild as HTMLElement;
        inner.style.transform = `scale(${Math.min(1, (CARD - 20) / Math.max(1, inner.offsetHeight))})`;
      });

    function tick() {
      frame = requestAnimationFrame(tick);
      fit();
      if (media.matches) {
        cards.forEach((card) => {
          card.style.transform = card.style.opacity = card.style.filter = card.style.visibility = "";
          card.inert = false;
        });
        return;
      }

      const rect = section!.getBoundingClientRect();
      const goal = clamp(-rect.top / Math.max(1, rect.height - window.innerHeight));
      shown += (goal - shown) * 0.1;

      const { clientWidth: w, clientHeight: h } = stage!;
      const cols = Math.max(1, Math.min(cards.length, 4, Math.floor(w / 240)));
      const rows = Math.ceil(cards.length / cols);
      const cell = Math.min(w / cols, 340);
      const small = (cell - 14) / CARD;
      const big = Math.min(1.5, (w * 0.84) / CARD, (h * 0.88) / CARD);

      // Which card is at the front (starts slightly before the first one)
      const focus = mix(-0.8, cards.length - 1, clamp(shown / FLY_END));
      const m = smooth(clamp((shown - FLY_END) / (GRID_END - FLY_END)));
      const extra = Math.max(0, rows * cell - h);
      const pan = clamp((shown - GRID_END) / (0.98 - GRID_END));
      const top = extra > 0 ? extra / 2 - pan * extra : 0;
      stage!.style.clipPath = m > 0.99 ? "inset(0)" : "none";

      cards.forEach((card, i) => {
        const d = i - focus; // > 0 is still behind, < 0 has passed
        const side = i % 2 ? 1 : -1;
        const back = clamp(d, 0, 5);
        const gone = clamp(-d);
        const off = smooth(clamp(back));

        const row = Math.floor(i / cols);
        const inRow = Math.min(cols, cards.length - row * cols);

        const x = mix(side * (off * w * 0.3 - smooth(gone) * w * 0.85), ((i % cols) - (inRow - 1) / 2) * cell, m);
        const y = mix(-back * h * 0.07, (row - (rows - 1) / 2) * cell + top, m);
        const z = mix(-back * 750 + gone * 300, 0, m);
        const turnY = mix(-side * off * 42 + side * gone * 55, 0, m);
        const turnX = mix(off * 10, 0, m);
        const alpha = mix(clamp(1 - back * 0.24) * (1 - gone), 1, m);

        card.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) rotateY(${turnY}deg) rotateX(${turnX}deg) scale(${mix(big, small, m)})`;
        card.style.opacity = String(alpha);
        card.style.visibility = alpha < 0.02 ? "hidden" : "visible";
        card.style.filter = `blur(${(clamp(back - 0.3, 0, 3) * 1.6 * (1 - m)).toFixed(1)}px)`;
        card.style.zIndex = String(Math.round(1000 - d * 10));
        card.inert = m < 0.9 && Math.abs(d) > 0.5;
      });
      if (barRef.current) barRef.current.style.transform = `scaleX(${shown})`;
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [n, category]);

  function choose(next: string) {
    setCategory(next);
    // Restart the fly-in from the first card of the new tab
    const section = sectionRef.current!;
    if (section.getBoundingClientRect().top < 0) section.scrollIntoView({ behavior: "auto" });
  }

  function showAll() {
    const section = sectionRef.current!;
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + section.offsetHeight - window.innerHeight, behavior: "smooth" });
  }

  return (
    <section
      ref={sectionRef}
      id="events"
      className="relative motion-reduce:!h-auto"
      style={{ height: n ? `${Math.max(260, 160 + n * 55)}svh` : "100svh" }}
    >
      <div className="sticky top-0 flex h-[100svh] flex-col items-center gap-3 overflow-hidden px-3 py-4 sm:py-6 motion-reduce:static motion-reduce:h-auto">
        <header className="text-center">
          <p className="text-[13px] font-semibold uppercase tracking-[0.3em] text-[var(--color-accent)] [@media(max-height:600px)]:hidden">Featured events</p>
          <h2 className="text-[clamp(2rem,min(8vw,9svh),4.5rem)] font-black uppercase leading-none tracking-tight">Events.</h2>
          <span aria-hidden="true" className="mx-auto mt-3 block h-1.5 w-28 rounded-full bg-[var(--color-accent)] [@media(max-height:600px)]:hidden" />
        </header>

        <div role="group" aria-label={eventsContent.filterLabel} className="flex max-w-full shrink-0 gap-2 overflow-x-auto">
          {["All", ...eventsContent.categories].map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => choose(c)}
              className={`min-h-11 shrink-0 rounded-full border px-4 text-[13px] font-semibold backdrop-blur-md transition-colors ${category === c ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-text)]" : "border-[var(--color-border)] bg-[var(--color-surface-glass)]"}`}
            >
              {c}
            </button>
          ))}
        </div>

        <div
          key={category}
          ref={stageRef}
          className="relative min-h-0 w-full max-w-6xl flex-1 [perspective:1200px] [transform-style:preserve-3d] motion-reduce:flex motion-reduce:flex-none motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-4"
        >
          {list.map((event) => (
            <div
              key={event.slug}
              className="absolute left-1/2 top-1/2 flex items-start justify-center overflow-hidden rounded-[22px] border-2 border-[var(--color-accent)] bg-[var(--color-surface)] p-2 text-[var(--color-text)] shadow-[0_30px_60px_-18px_rgba(65,105,225,0.75)] will-change-transform motion-reduce:relative motion-reduce:left-0 motion-reduce:top-0"
              style={{ width: CARD, height: CARD }}
            >
              <div className="grid w-full origin-top [&_img]:max-h-40 [&_img]:w-full [&_img]:object-cover">
                <EventCard event={event} questCode={event.questCode} linkLabel={eventsContent.cardLinkLabel} />
              </div>
            </div>
          ))}
        </div>

        {n === 0 ? (
          <p className="text-[var(--color-muted)]">
            {events.length === 0 ? eventsContent.emptyMessage : eventsContent.noCategoryMatches}
          </p>
        ) : (
          <button type="button" onClick={showAll} className="min-h-12 shrink-0 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-glass)] px-8 font-bold backdrop-blur-xl hover:border-[var(--color-accent)] motion-reduce:hidden">
            View all events
          </button>
        )}
        <div aria-hidden="true" className="h-[3px] w-[min(70%,360px)] shrink-0 bg-[var(--color-border)] motion-reduce:hidden">
          <span ref={barRef} className="block h-full origin-left scale-x-0 bg-[var(--color-accent)]" />
        </div>
      </div>
    </section>
  );
}
