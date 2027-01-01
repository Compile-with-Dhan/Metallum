"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

interface HangingFrameProps {
  imageSrc: string;
  imageAlt: string;
  title: string;
  subtitle: string;
  hint: string;
}

export function HangingFrame({
  imageSrc,
  imageAlt,
  title,
  subtitle,
  hint,
}: HangingFrameProps) {
  const swingRef = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const lineLRef = useRef<SVGLineElement | null>(null);
  const lineRRef = useRef<SVGLineElement | null>(null);

  useEffect(() => {
    const swing = swingRef.current;
    const frame = frameRef.current;
    const glare = glareRef.current;
    const svg = svgRef.current;
    const lineL = lineLRef.current;
    const lineR = lineRRef.current;
    if (!swing || !frame || !glare || !svg || !lineL || !lineR) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    function updateStrings() {
      if (!swing || !frame || !svg || !lineL || !lineR) return;
      const w = swing.offsetWidth || 300;
      const h = svg.getBoundingClientRect().height || 120;
      const fw = frame.offsetWidth || 280;
      const fl = (w - fw) / 2;
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      lineL.setAttribute("x1", String(w / 2));
      lineL.setAttribute("y1", "0");
      lineL.setAttribute("x2", String(fl + fw * 0.14));
      lineL.setAttribute("y2", String(h - 2));
      lineR.setAttribute("x1", String(w / 2));
      lineR.setAttribute("y1", "0");
      lineR.setAttribute("x2", String(fl + fw * 0.86));
      lineR.setAttribute("y2", String(h - 2));
    }

    updateStrings();

    let angle = 0;
    let vel = 0;
    let tiltX = 0;
    let tiltVel = 0;
    let dragging = false;
    let startX = 0;
    let startAngle = 0;
    let lastSy = window.scrollY;
    let visible = true;
    let rafId = 0;

    const clamp = (v: number, min: number, max: number) =>
      Math.max(min, Math.min(max, v));

    function onPointerDown(event: PointerEvent) {
      if (motionQuery.matches || !swing) return;
      dragging = true;
      startX = event.clientX;
      startAngle = angle;
      try {
        swing.setPointerCapture(event.pointerId);
      } catch {
      }
      swing.style.cursor = "grabbing";
    }

    function onPointerMove(event: PointerEvent) {
      if (motionQuery.matches) return;
      if (dragging) {
        const nextAngle = clamp(startAngle + (event.clientX - startX) * 0.12, -32, 32);
        vel = nextAngle - angle;
        angle = nextAngle;
      } else if (event.pointerType === "mouse") {
        vel += clamp(event.movementX || 0, -32, 32) * 0.014;
        tiltVel = clamp(tiltVel + clamp(event.movementY || 0, -32, 32) * 0.015, -2.5, 2.5);
      }
    }

    function onPointerUp() {
      dragging = false;
      if (swing) {
        swing.style.cursor = "grab";
      }
    }

    swing.addEventListener("pointerdown", onPointerDown, { passive: true });
    swing.addEventListener("pointermove", onPointerMove, { passive: true });
    swing.addEventListener("pointerup", onPointerUp);
    swing.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("resize", updateStrings, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: "120px" }
    );
    observer.observe(swing);

    function tick(now: number) {
      if (!swing || !glare) return;
      const ds = window.scrollY - lastSy;
      lastSy = window.scrollY;
      if (visible && !motionQuery.matches) {
        if (!dragging) {
          vel += -angle * 0.014;
          vel *= 0.982;
          vel += clamp(ds, -60, 60) * 0.0035;
          vel = clamp(vel, -2.2, 2.2);
          angle = clamp(angle + vel, -28, 28);
        }
        tiltVel += -tiltX * 0.032;
        tiltVel *= 0.92;
        tiltX += tiltVel;
        const idle = Math.sin(now / 1700) * 1.1;
        swing.style.transform = `rotateZ(${(angle + idle).toFixed(3)}deg) rotateY(${(angle * 0.55).toFixed(3)}deg) rotateX(${tiltX.toFixed(3)}deg)`;
        glare.style.transform = `translateX(${(-angle * 2.5).toFixed(2)}%)`;
      }
      if (!motionQuery.matches) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    if (!motionQuery.matches) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      observer.disconnect();
      swing.removeEventListener("pointerdown", onPointerDown);
      swing.removeEventListener("pointermove", onPointerMove);
      swing.removeEventListener("pointerup", onPointerUp);
      swing.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("resize", updateStrings);
    };
  }, []);

  return (
    <div className="relative mx-auto flex flex-col items-center pt-1.5" style={{ perspective: "1200px" }}>
      <span
        aria-hidden="true"
        className="absolute left-1/2 top-0 z-10 h-3.5 w-3.5 -translate-x-1/2 rounded-full border border-white/25 bg-neutral-700 shadow-[0_2px_8px_rgba(0,0,0,0.8),0_0_12px_rgba(255,106,26,0.38)]"
      />

      <div
        ref={swingRef}
        className="relative cursor-grab select-none pt-24 will-change-transform sm:pt-28"
        style={{
          transformOrigin: "50% 0",
          transformStyle: "preserve-3d",
          touchAction: "pan-y",
        }}
      >
        <svg
          ref={svgRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 h-[calc(16px+6rem)] w-full overflow-visible sm:h-[calc(16px+7rem)]"
        >
          <line
            ref={lineLRef}
            stroke="rgba(212,212,216,0.52)"
            strokeWidth="1.4"
          />
          <line
            ref={lineRRef}
            stroke="rgba(212,212,216,0.52)"
            strokeWidth="1.4"
          />
        </svg>

        <div
          ref={frameRef}
          className="relative w-[270px] rounded-[20px] border border-[var(--color-border-strong)] bg-[linear-gradient(145deg,rgba(255,255,255,0.14),rgba(255,255,255,0.02)_40%,rgba(0,0,0,0.32)),linear-gradient(#241c18,#110d0c)] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_28px_56px_-22px_rgba(0,0,0,0.85)] sm:w-[320px]"
        >
          <span
            aria-hidden="true"
            className="absolute left-[14%] top-[-6px] h-3 w-3 -translate-x-1/2 rounded-full border-2 border-neutral-400"
          />
          <span
            aria-hidden="true"
            className="absolute right-[14%] top-[-6px] h-3 w-3 translate-x-1/2 rounded-full border-2 border-neutral-400"
          />

          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-white/15 bg-[radial-gradient(circle_at_50%_38%,#b83e00_0%,#3a1406_52%,#090606_100%)]">
            <div className="absolute inset-0 flex items-center justify-center p-8">
              <Image
                src={imageSrc}
                alt={imageAlt}
                width={691}
                height={216}
                unoptimized
                className="pointer-events-none h-auto w-full object-contain brightness-0 invert drop-shadow-[0_6px_18px_rgba(0,0,0,0.65)]"
              />
            </div>
            <div
              ref={glareRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.16)_0%,transparent_32%,transparent_68%,rgba(255,106,26,0.1)_100%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(5,5,7,0.86),transparent_52%)]"
            />
            <div className="absolute inset-x-3 bottom-4 text-center">
              <p className="font-display text-[20px] font-black uppercase tracking-[0.06em] text-white">
                {title}
              </p>
              <p className="mt-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#ff9f68]">
                {subtitle}
              </p>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-5 text-center font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--color-muted)]">
        {hint}
      </p>
    </div>
  );
}
