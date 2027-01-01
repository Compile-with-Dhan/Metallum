"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// A wide 3D orbit that turns by itself, with page scroll, and by dragging.
export function Orbit({ items, label }: { items: { key: string; node: ReactNode }[]; label: string }) {
  const [playing, setPlaying] = useState(true);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const offset = useRef(0);
  const pointer = useRef({ x: 0, moved: 0, over: false });

  const n = items.length;
  const slots = n ? n * Math.ceil(8 / n) : 0;
  const step = 360 / Math.max(slots, 1);

  useEffect(() => {
    const box = boxRef.current;
    const track = trackRef.current;
    if (!box || !track) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = performance.now();
    let shown = 0;
    function tick(now: number) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (playing && !reduced && !pointer.current.over && !track!.contains(document.activeElement)) {
        offset.current -= dt * 8;
      }
      const rect = box!.getBoundingClientRect();
      const scrolled = reduced ? 0 : (rect.top - window.innerHeight / 2) * 0.16;
      shown += (offset.current + scrolled - shown) * Math.min(1, dt * 6);
      const rx = Math.min(rect.width * 0.38, 480);
      Array.from(track!.children).forEach((child, i) => {
        const el = child as HTMLElement;
        const a = ((i * step + shown) * Math.PI) / 180;
        const c = Math.cos(a);
        el.style.transform = `translate3d(${Math.sin(a) * rx}px, ${(c - 1) * 45}px, ${(c - 1) * 650}px) rotateY(${-Math.sin(a) * 40}deg)`;
        el.style.opacity = String(0.3 + 0.35 * (c + 1));
        el.style.zIndex = String(Math.round((c + 1) * 100));
        el.inert = c < 0.6;
      });
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, step, slots]);

  const turn = (by: number) => {
    offset.current -= by * step;
  };
  const control =
    "min-h-11 min-w-11 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-glass)] px-4 text-[var(--color-text)] backdrop-blur-md hover:border-[var(--color-accent)]";

  return (
    <div ref={boxRef} className="space-y-4">
      <div
        role="region"
        aria-label={label}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") pointer.current.over = true;
        }}
        onPointerLeave={() => (pointer.current.over = false)}
        onPointerDown={(e) => {
          pointer.current.x = e.clientX;
          pointer.current.moved = 0;
        }}
        onPointerMove={(e) => {
          if (e.buttons !== 1) return;
          const dx = e.clientX - pointer.current.x;
          pointer.current.x = e.clientX;
          pointer.current.moved += Math.abs(dx);
          offset.current += dx * 0.3;
        }}
        onClickCapture={(e) => {
          if (pointer.current.moved > 8) e.preventDefault();
          pointer.current.moved = 0;
        }}
        onDragStart={(e) => e.preventDefault()}
        className="touch-pan-y select-none overflow-hidden pb-10 pt-24 [perspective:1400px]"
      >
        <div ref={trackRef} className="grid justify-center [transform-style:preserve-3d]">
          {Array.from({ length: slots }, (_, i) => (
            <div
              key={`${items[i % n].key}-${i}`}
              aria-hidden={i >= n}
              className="grid w-[clamp(180px,48vw,250px)] [grid-area:1/1]"
            >
              {items[i % n].node}
            </div>
          ))}
        </div>
      </div>
      {n > 0 ? (
        <div className="flex justify-center gap-3">
          <button type="button" aria-label="Previous" onClick={() => turn(-1)} className={control}>←</button>
          <button type="button" onClick={() => setPlaying(!playing)} className={control}>{playing ? "Pause" : "Play"}</button>
          <button type="button" aria-label="Next" onClick={() => turn(1)} className={control}>→</button>
        </div>
      ) : null}
    </div>
  );
}
