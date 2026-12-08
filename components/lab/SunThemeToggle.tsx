"use client";

import { useEffect, useRef } from "react";

interface SunThemeToggleProps {
  isLight: boolean;
  onToggle: () => void;
  lightLabel: string;
  darkLabel: string;
}

export function SunThemeToggle({
  isLight,
  onToggle,
  lightLabel,
  darkLabel,
}: SunThemeToggleProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isLightRef = useRef(isLight);

  useEffect(() => {
    isLightRef.current = isLight;
  }, [isLight]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 36;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = 0;
    let angle = 0.4;
    let prev = performance.now();

    function drawSun(t: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2;
      const light = isLightRef.current;

      const coreStroke = light ? "#B83E00" : "#FF6A1A";
      const coreFill = light ? "#FF6A1A" : "#14181D";
      const ringColor = light ? "#B83E00" : "#98A1AD";
      const rayColor = light ? "#B83E00" : "#98A1AD";

      const tilt = 0.48;
      const cosT = Math.cos(t * 0.7);
      const sinT = Math.sin(t * 0.7);

      ctx.lineWidth = 1.15;
      ctx.strokeStyle = rayColor;
      for (let i = 0; i < 8; i += 1) {
        const a = t * 0.35 + (i * Math.PI) / 4;
        const r1 = light ? 9.5 : 8.5;
        const r2 = light ? 14.5 : 12.0;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
        ctx.stroke();
      }

      ctx.beginPath();
      const ringRadius = 11.5;
      for (let i = 0; i <= 32; i += 1) {
        const theta = (i / 32) * Math.PI * 2;
        const rx = Math.cos(theta) * ringRadius;
        const ry = Math.sin(theta) * ringRadius;
        const x3d = rx * cosT - ry * sinT * 0.35;
        const y3d = ry * tilt + rx * sinT * 0.18;
        if (i === 0) {
          ctx.moveTo(cx + x3d, cy + y3d);
        } else {
          ctx.lineTo(cx + x3d, cy + y3d);
        }
      }
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.beginPath();
      const coreR = light ? 6.2 : 5.4;
      for (let i = 0; i < 8; i += 1) {
        const a = t * 0.25 + (i * Math.PI) / 4;
        const px = cx + Math.cos(a) * coreR;
        const py = cy + Math.sin(a) * coreR;
        if (i === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.closePath();
      ctx.fillStyle = coreFill;
      ctx.fill();
      ctx.strokeStyle = coreStroke;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    function tick(now: number) {
      const dt = Math.min(Math.max((now - prev) * 0.001, 0), 0.05);
      prev = now;
      if (!motionQuery.matches && !document.hidden) {
        angle += dt;
      }
      drawSun(angle);
      if (!motionQuery.matches) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    drawSun(angle);
    if (!motionQuery.matches) {
      rafId = window.requestAnimationFrame(tick);
    }

    function handleMotionChange() {
      if (motionQuery.matches) {
        if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        drawSun(angle);
      } else if (rafId === 0) {
        prev = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    }

    motionQuery.addEventListener("change", handleMotionChange);
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, [isLight]);

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isLight}
      aria-label={isLight ? darkLabel : lightLabel}
      className="group relative inline-flex h-[38px] w-[38px] items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] md:h-11 md:w-11"
    >
      <span className="hud-card-clip flex h-full w-full items-center justify-center bg-[var(--color-border)] p-[1px] transition-colors duration-150 group-hover:bg-[var(--color-accent)]">
        <span className="hud-card-clip flex h-full w-full items-center justify-center bg-[var(--color-surface)]">
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none h-7 w-7"
          />
        </span>
      </span>
    </button>
  );
}
