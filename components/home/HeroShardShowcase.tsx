"use client";

import { useEffect, useRef } from "react";

interface ShardState {
  el: SVGGElement;
  dx: number;
  dy: number;
  vx: number;
  vy: number;
  cx: number;
  cy: number;
  seed: number;
  drag: boolean;
  ox: number;
  oy: number;
}

const SHARD_POLYS: Array<Array<[number, number]>> = [
  [
    [0, 0],
    [34, 0],
    [51, 46],
    [31, 100],
    [0, 100],
  ],
  [
    [36, 0],
    [76, 0],
    [59, 52],
    [53, 45],
  ],
  [
    [78, 0],
    [100, 0],
    [100, 100],
    [73, 100],
    [60, 54],
  ],
  [
    [33, 100],
    [52, 49],
    [59, 56],
    [71, 100],
  ],
];

function insetPoly(
  pts: Array<[number, number]>,
  gap: number
): Array<[number, number]> {
  const n = pts.length;
  let area = 0;
  for (let i = 0; i < n; i += 1) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    area += a[0] * b[1] - b[0] * a[1];
  }
  const sg = area > 0 ? 1 : -1;
  const lines: Array<[[number, number], [number, number]]> = [];
  for (let i = 0; i < n; i += 1) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * sg;
    const ny = (dx / len) * sg;
    lines.push([
      [a[0] + nx * gap, a[1] + ny * gap],
      [b[0] + nx * gap, b[1] + ny * gap],
    ]);
  }
  const out: Array<[number, number]> = [];
  for (let i = 0; i < n; i += 1) {
    const l1 = lines[(i - 1 + n) % n];
    const l2 = lines[i];
    const [p, q] = l1;
    const [r, s] = l2;
    const d1x = q[0] - p[0];
    const d1y = q[1] - p[1];
    const d2x = s[0] - r[0];
    const d2y = s[1] - r[1];
    const den = d1x * d2y - d1y * d2x;
    if (Math.abs(den) < 1e-6) {
      out.push(l2[0]);
      continue;
    }
    const t = ((r[0] - p[0]) * d2y - (r[1] - p[1]) * d2x) / den;
    out.push([p[0] + d1x * t, p[1] + d1y * t]);
  }
  return out;
}

function roundedPath(pts: Array<[number, number]>, r: number): string {
  const n = pts.length;
  let d = "";
  for (let i = 0; i < n; i += 1) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const v1x = p0[0] - p1[0];
    const v1y = p0[1] - p1[1];
    const v2x = p2[0] - p1[0];
    const v2y = p2[1] - p1[1];
    const l1 = Math.hypot(v1x, v1y) || 1;
    const l2 = Math.hypot(v2x, v2y) || 1;
    const rr = Math.min(r, l1 / 2.2, l2 / 2.2);
    const ax = p1[0] + (v1x / l1) * rr;
    const ay = p1[1] + (v1y / l1) * rr;
    const bx = p1[0] + (v2x / l2) * rr;
    const by = p1[1] + (v2y / l2) * rr;
    d += `${i === 0 ? "M" : "L"}${ax.toFixed(1)} ${ay.toFixed(1)}Q${p1[0].toFixed(1)} ${p1[1].toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
  }
  return `${d}Z`;
}

const VIEW_W = 540;
const VIEW_H = 440;

const SHARD_PATHS = SHARD_POLYS.map((poly, idx) => {
  const scaled = poly.map(([x, y]) => [(x / 100) * VIEW_W, (y / 100) * VIEW_H] as [number, number]);
  const inset = insetPoly(scaled, 4);
  const cx = inset.reduce((acc, p) => acc + p[0], 0) / inset.length;
  const cy = inset.reduce((acc, p) => acc + p[1], 0) / inset.length;
  return {
    id: `hero-shard-${idx}`,
    d: roundedPath(inset, 18),
    cx,
    cy,
    seed: (idx * 0.37 + 0.19) % 1,
  };
});

export function HeroShardShowcase() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<SVGSVGElement | null>(null);
  const groupRefs = useRef<Array<SVGGElement | null>>([]);

  useEffect(() => {
    const container = containerRef.current;
    const stage = stageRef.current;
    if (!container || !stage) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const states: ShardState[] = SHARD_PATHS.map((shard, idx) => {
      const el = groupRefs.current[idx];
      return {
        el: el as SVGGElement,
        dx: 0,
        dy: 0,
        vx: 0,
        vy: 0,
        cx: shard.cx / VIEW_W - 0.5,
        cy: shard.cy / VIEW_H - 0.5,
        seed: shard.seed,
        drag: false,
        ox: 0,
        oy: 0,
      };
    }).filter((s) => Boolean(s.el));

    let tiltX = 0;
    let tiltY = 0;
    let targetNx = 0;
    let targetNy = 0;
    let scrollP = 0;
    let rafId = 0;
    let visible = true;

    const cleanups: Array<() => void> = [];

    if (finePointer && !motionQuery.matches) {
      states.forEach((s) => {
        s.el.style.cursor = "grab";
        const onDown = (event: PointerEvent) => {
          s.drag = true;
          s.ox = event.clientX - s.dx;
          s.oy = event.clientY - s.dy;
          s.el.style.cursor = "grabbing";
          try {
            s.el.setPointerCapture(event.pointerId);
          } catch {
          }
        };
        const onMove = (event: PointerEvent) => {
          if (!s.drag) return;
          const nx = event.clientX - s.ox;
          const ny = event.clientY - s.oy;
          s.vx = nx - s.dx;
          s.vy = ny - s.dy;
          s.dx = nx;
          s.dy = ny;
        };
        const onUp = () => {
          s.drag = false;
          s.el.style.cursor = "grab";
        };
        s.el.addEventListener("pointerdown", onDown);
        s.el.addEventListener("pointermove", onMove);
        s.el.addEventListener("pointerup", onUp);
        s.el.addEventListener("pointercancel", onUp);
        cleanups.push(() => {
          s.el.removeEventListener("pointerdown", onDown);
          s.el.removeEventListener("pointermove", onMove);
          s.el.removeEventListener("pointerup", onUp);
          s.el.removeEventListener("pointercancel", onUp);
        });
      });
    }

    function onWindowMove(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      targetNx = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      targetNy = (event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: "200px" }
    );
    observer.observe(container);

    function tick(now: number) {
      if (!stage) return;
      if (visible && !motionQuery.matches) {
        const targetScroll = Math.min(Math.max(window.scrollY / 680, 0), 1);
        scrollP += (targetScroll - scrollP) * 0.08;
        tiltX += (targetNx - tiltX) * 0.06;
        tiltY += (targetNy - tiltY) * 0.06;

        if (finePointer) {
          stage.style.transform = `rotateY(${(tiltX * 7).toFixed(2)}deg) rotateX(${(-tiltY * 6).toFixed(2)}deg)`;
        }

        for (let i = 0; i < states.length; i += 1) {
          const s = states[i];
          if (!s.drag) {
            s.vx += -s.dx * 0.08;
            s.vy += -s.dy * 0.08;
            s.vx *= 0.82;
            s.vy *= 0.82;
            s.dx += s.vx;
            s.dy += s.vy;
          }
          const bob = Math.sin(now / 1100 + i * 1.6) * 2.5;
          const explode = scrollP * scrollP * (3 - 2 * scrollP);
          const fx = s.cx * 150 + (s.seed - 0.5) * 32;
          const fy = s.cy * 110 + (s.seed - 0.5) * 22;
          const tx = s.dx + fx * explode + tiltX * s.cx * 10;
          const ty = s.dy + fy * explode + bob + tiltY * s.cy * 8;
          const rot = (s.seed - 0.5) * 14 * explode;
          s.el.style.transformOrigin = `${SHARD_PATHS[i].cx.toFixed(1)}px ${SHARD_PATHS[i].cy.toFixed(1)}px`;
          s.el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;
          s.el.style.opacity = String(Math.max(0.2, 1 - explode * 0.65).toFixed(3));
        }
      }
      if (!motionQuery.matches) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    if (!motionQuery.matches) {
      window.addEventListener("pointermove", onWindowMove, { passive: true });
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      observer.disconnect();
      window.removeEventListener("pointermove", onWindowMove);
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative mx-auto w-full max-w-[540px]"
      style={{ perspective: "1200px" }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(closest-side,rgba(255,106,26,0.22),transparent_72%)]"
      />
      <svg
        ref={stageRef}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="img"
        aria-label="Metallum 2027 split-glass forge showcase artwork"
        className="relative z-10 h-auto w-full overflow-visible drop-shadow-[0_24px_48px_rgba(0,0,0,0.65)] will-change-transform"
        style={{ transformStyle: "preserve-3d" }}
      >
        <defs>
          {SHARD_PATHS.map((shard) => (
            <clipPath key={shard.id} id={shard.id}>
              <path d={shard.d} />
            </clipPath>
          ))}
          <radialGradient id="forge-shard-bg" cx="50%" cy="42%" r="68%">
            <stop offset="0%" stopColor="#ff6a1a" stopOpacity="0.92" />
            <stop offset="34%" stopColor="#8c2b05" stopOpacity="0.92" />
            <stop offset="72%" stopColor="#1b0e0b" stopOpacity="0.98" />
            <stop offset="100%" stopColor="#070506" stopOpacity="1" />
          </radialGradient>
          <linearGradient id="forge-shard-edge" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.58" />
            <stop offset="38%" stopColor="#ffffff" stopOpacity="0.1" />
            <stop offset="72%" stopColor="#ff853d" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.28" />
          </linearGradient>
          <linearGradient id="forge-shard-sheen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="100%" stopColor="#ff6a1a" stopOpacity="0.12" />
          </linearGradient>
        </defs>

        {SHARD_PATHS.map((shard, idx) => (
          <g
            key={shard.id}
            ref={(el) => {
              groupRefs.current[idx] = el;
            }}
          >
            <g clipPath={`url(#${shard.id})`}>
              <rect
                x="0"
                y="0"
                width={VIEW_W}
                height={VIEW_H}
                fill="url(#forge-shard-bg)"
              />
              <g opacity="0.22" stroke="#ffd4b8" strokeWidth="1" fill="none">
                <path d="M0 110 L540 110 M0 220 L540 220 M0 330 L540 330" />
                <path d="M135 0 L135 440 M270 0 L270 440 M405 0 L405 440" />
                <circle cx="270" cy="220" r="142" />
                <circle cx="270" cy="220" r="96" />
              </g>
              <image
                href="/images/metallum-2027-logo.webp"
                x="44"
                y="148"
                width="452"
                height="142"
                preserveAspectRatio="xMidYMid meet"
                style={{ filter: "brightness(0) invert(1) drop-shadow(0 8px 20px rgba(0,0,0,0.55))" }}
              />
              <text
                x="270"
                y="342"
                textAnchor="middle"
                fill="rgba(255,244,236,0.78)"
                fontSize="13"
                fontWeight="700"
                letterSpacing="5"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              >
                8TH EDITION · IIEST SHIBPUR
              </text>
              <rect
                x="0"
                y="0"
                width={VIEW_W}
                height={VIEW_H}
                fill="url(#forge-shard-sheen)"
              />
            </g>
            <path
              d={shard.d}
              fill="none"
              stroke="url(#forge-shard-edge)"
              strokeWidth="1.5"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
