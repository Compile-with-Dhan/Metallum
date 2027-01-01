"use client";

import { useEffect, useRef } from "react";

interface Spark {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

interface NavigatorConnectionLike {
  saveData?: boolean;
  effectiveType?: string;
}

const MAX_SPARKS = 96;

export function SparkCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const navConn = (navigator as Navigator & { connection?: NavigatorConnectionLike })
      .connection;
    const isConstrained = Boolean(
      navConn?.saveData ||
        navConn?.effectiveType === "slow-2g" ||
        navConn?.effectiveType === "2g"
    );
    if (isConstrained) return;

    const desktopQuery = window.matchMedia(
      "(min-width: 1024px) and (hover: hover) and (pointer: fine)"
    );
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sparks: Spark[] = Array.from({ length: MAX_SPARKS }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 1.5,
    }));

    let cursorIdx = 0;
    let rafId = 0;
    let lastX = 0;
    let lastY = 0;
    let hasLast = false;
    let lastSpawn = 0;
    let lastTime = 0;
    let isLight = document.documentElement.dataset.theme === "light";
    let width = window.innerWidth;
    let height = window.innerHeight;
    let enabled = desktopQuery.matches && !motionQuery.matches;

    function resize() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawn(x: number, y: number, mvx: number, mvy: number) {
      const s = sparks[cursorIdx];
      cursorIdx = (cursorIdx + 1) % MAX_SPARKS;
      const spread = 0.9 + Math.random() * 1.4;
      const angle = Math.random() * Math.PI * 2;
      s.active = true;
      s.x = x;
      s.y = y;
      s.vx = mvx * 0.14 + Math.cos(angle) * spread * 0.65;
      s.vy = mvy * 0.14 + Math.sin(angle) * spread * 0.65 - 0.55;
      s.life = 0;
      s.maxLife = 280 + Math.random() * 340;
      s.size = 1.4 + Math.random() * 2.1;
    }

    function tick(now: number) {
      if (!ctx) return;
      const dt = lastTime === 0 ? 16.7 : Math.min(now - lastTime, 48);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);
      if (document.hidden || !enabled) {
        rafId = 0;
        lastTime = 0;
        return;
      }

      ctx.globalCompositeOperation = isLight ? "source-over" : "lighter";

      let alive = 0;
      const drag = Math.pow(0.92, dt / 16.7);

      for (let i = 0; i < MAX_SPARKS; i += 1) {
        const s = sparks[i];
        if (!s.active) continue;
        s.life += dt;
        if (s.life >= s.maxLife) {
          s.active = false;
          continue;
        }
        alive += 1;
        s.vx *= drag;
        s.vy = s.vy * drag + 0.018 * (dt / 16.7);
        s.x += s.vx * (dt / 16.7);
        s.y += s.vy * (dt / 16.7);

        const t = 1 - s.life / s.maxLife;
        const radius = s.size * (0.45 + t * 0.9);
        const alpha = isLight ? t * 0.55 : t * 0.85;
        const outer = radius * 3.1;

        const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, outer);
        if (isLight) {
          grad.addColorStop(0, `rgba(184,62,0,${alpha.toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(212,76,8,${(alpha * 0.45).toFixed(3)})`);
          grad.addColorStop(1, "rgba(184,62,0,0)");
        } else {
          grad.addColorStop(0, `rgba(255,244,230,${alpha.toFixed(3)})`);
          grad.addColorStop(0.32, `rgba(255,106,26,${(alpha * 0.88).toFixed(3)})`);
          grad.addColorStop(1, "rgba(184,62,0,0)");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(s.x, s.y, outer, 0, Math.PI * 2);
        ctx.fill();
      }

      if (alive > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
        lastTime = 0;
      }
    }

    function ensureRunning() {
      if (rafId === 0 && enabled && !document.hidden) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function onPointerMove(event: PointerEvent) {
      if (!enabled || event.pointerType !== "mouse") return;
      const now = performance.now();
      const x = event.clientX;
      const y = event.clientY;
      if (!hasLast) {
        lastX = x;
        lastY = y;
        hasLast = true;
        return;
      }
      const dx = x - lastX;
      const dy = y - lastY;
      const dist = Math.hypot(dx, dy);
      if (dist < 4 && now - lastSpawn < 40) return;

      const count = dist > 26 ? 3 : dist > 12 ? 2 : 1;
      for (let i = 0; i < count; i += 1) {
        const frac = count === 1 ? 1 : (i + 1) / count;
        spawn(lastX + dx * frac, lastY + dy * frac, dx, dy);
      }
      lastX = x;
      lastY = y;
      lastSpawn = now;
      ensureRunning();
    }

    function onPointerDown(event: PointerEvent) {
      if (!enabled || event.pointerType !== "mouse") return;
      for (let i = 0; i < 6; i += 1) {
        const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
        const speed = 2.4 + Math.random() * 2.2;
        spawn(
          event.clientX,
          event.clientY,
          Math.cos(angle) * speed * 6,
          Math.sin(angle) * speed * 6
        );
      }
      ensureRunning();
    }

    function syncEnabled() {
      enabled = desktopQuery.matches && !motionQuery.matches;
      if (!enabled && ctx) {
        ctx.clearRect(0, 0, width, height);
        sparks.forEach((s) => {
          s.active = false;
        });
      }
    }

    resize();

    const themeObserver = new MutationObserver(() => {
      isLight = document.documentElement.dataset.theme === "light";
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    desktopQuery.addEventListener("change", syncEnabled);
    motionQuery.addEventListener("change", syncEnabled);

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      desktopQuery.removeEventListener("change", syncEnabled);
      motionQuery.removeEventListener("change", syncEnabled);
      themeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 hidden h-full w-full lg:block"
    />
  );
}
