"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

interface LiquidPillButtonProps {
  href: string;
  children: ReactNode;
  className?: string;
}

const PAD = 22;
const POINTS = 112;

export function LiquidPillButton({
  href,
  children,
  className,
}: LiquidPillButtonProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const linkRef = useRef<HTMLAnchorElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const linkEl = linkRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !linkEl || !canvas) return;

    const desktopQuery = window.matchMedia(
      "(min-width: 1024px) and (hover: hover) and (pointer: fine)"
    );
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let enabled = desktopQuery.matches && !motionQuery.matches;
    let visible = true;
    let rafId = 0;
    let w = 220;
    let h = 52;
    let mouseX = -9999;
    let mouseY = -9999;
    let pull = 0;
    let targetPull = 0;
    let hovered = false;
    let isLight = document.documentElement.dataset.theme === "light";

    function sizeCanvas() {
      if (!wrap || !canvas || !ctx) return;
      const rect = wrap.getBoundingClientRect();
      w = Math.max(120, Math.round(rect.width));
      h = Math.max(44, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round((w + PAD * 2) * dpr);
      canvas.height = Math.round((h + PAD * 2) * dpr);
      canvas.style.width = `${w + PAD * 2}px`;
      canvas.style.height = `${h + PAD * 2}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function capsulePoint(t: number, rx: number, ry: number): [number, number, number, number] {
      const r = ry;
      const flat = Math.max(0, rx - r);
      const perim = 4 * flat + 2 * Math.PI * r;
      let d = ((t % 1) + 1) % 1;
      d *= perim;
      const cx = PAD + w / 2;
      const cy = PAD + h / 2;

      if (d < flat * 2) {
        return [cx - flat + d, cy - r, 0, -1];
      }
      d -= flat * 2;
      if (d < Math.PI * r) {
        const a = -Math.PI / 2 + d / r;
        return [cx + flat + Math.cos(a) * r, cy + Math.sin(a) * r, Math.cos(a), Math.sin(a)];
      }
      d -= Math.PI * r;
      if (d < flat * 2) {
        return [cx + flat - d, cy + r, 0, 1];
      }
      d -= flat * 2;
      const a = Math.PI / 2 + d / r;
      return [cx - flat + Math.cos(a) * r, cy + Math.sin(a) * r, Math.cos(a), Math.sin(a)];
    }

    function draw(now: number) {
      if (!ctx || !enabled || !visible) {
        rafId = 0;
        return;
      }

      const sec = now * 0.001;
      pull += (targetPull - pull) * 0.14;
      ctx.clearRect(0, 0, w + PAD * 2, h + PAD * 2);

      const rx = w / 2 - 1;
      const ry = h / 2 - 1;
      const px = mouseX + PAD;
      const py = mouseY + PAD;

      const pts: Array<[number, number]> = [];
      for (let i = 0; i < POINTS; i += 1) {
        const t = i / POINTS;
        const [bx, by, nx, ny] = capsulePoint(t, rx, ry);
        const wave =
          (Math.sin(t * Math.PI * 6 + sec * 2.4) * 1.15 +
            Math.cos(t * Math.PI * 10 - sec * 1.9) * 0.65) *
          (0.45 + pull * 1.35);

        let dispX = nx * wave;
        let dispY = ny * wave;

        if (pull > 0.01) {
          const dx = px - bx;
          const dy = py - by;
          const dist = Math.hypot(dx, dy);
          if (dist < 108 && dist > 0.5) {
            const influence = Math.pow(1 - dist / 108, 2) * pull;
            const dot = (dx * nx + dy * ny) / dist;
            const bulge = Math.max(-2.5, Math.min(11, dot * 11.5 * influence));
            dispX += nx * bulge;
            dispY += ny * bulge;
          }
        }

        pts.push([bx + dispX, by + dispY]);
      }

      ctx.beginPath();
      const firstMidX = (pts[POINTS - 1][0] + pts[0][0]) / 2;
      const firstMidY = (pts[POINTS - 1][1] + pts[0][1]) / 2;
      ctx.moveTo(firstMidX, firstMidY);
      for (let i = 0; i < POINTS; i += 1) {
        const curr = pts[i];
        const next = pts[(i + 1) % POINTS];
        ctx.quadraticCurveTo(curr[0], curr[1], (curr[0] + next[0]) / 2, (curr[1] + next[1]) / 2);
      }
      ctx.closePath();

      const fillGrad = ctx.createLinearGradient(PAD, PAD, PAD + w, PAD + h);
      if (isLight) {
        fillGrad.addColorStop(0, hovered ? "#231b17" : "#1c1614");
        fillGrad.addColorStop(0.55, "#110d0b");
        fillGrad.addColorStop(1, hovered ? "#311608" : "#1c0e07");
      } else {
        fillGrad.addColorStop(0, hovered ? "#241611" : "#18120f");
        fillGrad.addColorStop(0.52, "#080709");
        fillGrad.addColorStop(1, hovered ? "#351707" : "#1c0e07");
      }

      ctx.save();
      ctx.shadowColor = isLight
        ? `rgba(184,62,0,${(0.32 + pull * 0.25).toFixed(2)})`
        : `rgba(255,106,26,${(0.38 + pull * 0.36).toFixed(2)})`;
      ctx.shadowBlur = 18 + pull * 12;
      ctx.fillStyle = fillGrad;
      ctx.fill();
      ctx.restore();

      const rimGrad = ctx.createLinearGradient(PAD, PAD, PAD + w, PAD + h);
      rimGrad.addColorStop(0, isLight ? "#d44c08" : "#ff853d");
      rimGrad.addColorStop(0.28, "rgba(255,255,255,0.42)");
      rimGrad.addColorStop(0.62, "rgba(255,255,255,0.12)");
      rimGrad.addColorStop(1, isLight ? "#b83e00" : "#ff6a1a");

      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = hovered ? 1.85 : 1.45;
      ctx.stroke();

      if (pull > 0.05) {
        const spot = ctx.createRadialGradient(px, py, 0, px, py, 78);
        spot.addColorStop(0, `rgba(255,133,61,${(0.28 * pull).toFixed(3)})`);
        spot.addColorStop(1, "rgba(255,106,26,0)");
        ctx.save();
        ctx.clip();
        ctx.fillStyle = spot;
        ctx.fillRect(0, 0, w + PAD * 2, h + PAD * 2);
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(draw);
    }

    function start() {
      if (enabled && visible && !document.hidden && rafId === 0) {
        rafId = window.requestAnimationFrame(draw);
      }
    }

    function onWindowMove(event: PointerEvent) {
      if (!enabled || !wrap || event.pointerType !== "mouse") return;
      const rect = wrap.getBoundingClientRect();
      mouseX = event.clientX - rect.left;
      mouseY = event.clientY - rect.top;
      const distX = Math.max(0, -mouseX, mouseX - rect.width);
      const distY = Math.max(0, -mouseY, mouseY - rect.height);
      const dist = Math.hypot(distX, distY);
      hovered = dist === 0;
      targetPull = dist < 110 ? 1 - dist / 110 : 0;
    }

    function onResize() {
      sizeCanvas();
    }

    function syncLiquidAttr() {
      if (!linkEl) return;
      if (enabled) {
        linkEl.dataset.liquid = "on";
      } else {
        delete linkEl.dataset.liquid;
        if (ctx) {
          ctx.clearRect(0, 0, w + PAD * 2, h + PAD * 2);
        }
      }
    }

    function syncEnabled() {
      enabled = desktopQuery.matches && !motionQuery.matches;
      syncLiquidAttr();
      if (enabled) {
        sizeCanvas();
        start();
      } else if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function onVisibilityChange() {
      if (!document.hidden) {
        start();
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
        if (visible) {
          start();
        }
      },
      { rootMargin: "120px" }
    );
    observer.observe(wrap);

    const themeObserver = new MutationObserver(() => {
      isLight = document.documentElement.dataset.theme === "light";
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    syncLiquidAttr();
    sizeCanvas();
    start();

    window.addEventListener("pointermove", onWindowMove, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    desktopQuery.addEventListener("change", syncEnabled);
    motionQuery.addEventListener("change", syncEnabled);

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      delete linkEl.dataset.liquid;
      observer.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onWindowMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      desktopQuery.removeEventListener("change", syncEnabled);
      motionQuery.removeEventListener("change", syncEnabled);
    };
  }, []);

  return (
    <div ref={wrapRef} className="relative inline-flex">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute -left-[22px] -top-[22px] z-0 hidden lg:block"
      />
      <Link
        ref={linkRef}
        href={href}
        className={cn("glass-pill-cta relative z-10", className)}
      >
        {children}
      </Link>
    </div>
  );
}
