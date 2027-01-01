"use client";

import { useEffect, useRef } from "react";

interface BokehParticle {
  tier: 0 | 1 | 2;
  r: number;
  sp: number;
  tw: number;
  ts: number;
  a: number;
  X: number;
  Y: number;
  Z: number;
}

function createBokehEngine(canvas: HTMLCanvasElement | OffscreenCanvas) {
  const ctx = canvas.getContext("2d") as
    | CanvasRenderingContext2D
    | OffscreenCanvasRenderingContext2D
    | null;
  const clamp = (v: number, a: number, b: number) =>
    Math.max(a, Math.min(b, v));
  let particles: BokehParticle[] = [];
  let width = 1;
  let height = 1;
  let lastT = 0;
  let lastSy = 0;

  function spawn(p: BokehParticle, far: boolean) {
    p.X = Math.random() * 2 - 1;
    p.Y = Math.random() * 2 - 1;
    p.Z = far ? 0.92 + Math.random() * 0.2 : 0.08 + Math.random() * 0.95;
  }

  function size(w: number, h: number, dpr: number) {
    if (!ctx) return;
    width = w;
    height = h;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(clamp((w * h) / 9500, 48, 150));
    particles = Array.from({ length: count }, () => {
      const k = Math.random();
      const tier: 0 | 1 | 2 = k < 0.62 ? 0 : k < 0.9 ? 1 : 2;
      const p: BokehParticle = {
        tier,
        r:
          tier === 0
            ? 0.9 + Math.random() * 1.1
            : tier === 1
              ? 2.0 + Math.random() * 2.4
              : 6.5 + Math.random() * 6.5,
        sp: 0.00055 + Math.random() * 0.001,
        tw: Math.random() * 6.2832,
        ts: 0.008 + Math.random() * 0.018,
        a: tier === 2 ? 0.14 + Math.random() * 0.14 : 0.45 + Math.random() * 0.35,
        X: 0,
        Y: 0,
        Z: 1,
      };
      spawn(p, false);
      return p;
    });
  }

  function frame(now: number, nx: number, ny: number, sy: number, light: boolean) {
    if (!ctx) return;
    const dt = Math.min((now - lastT) / 16.7 || 1, 3);
    lastT = now || lastT;
    const dsy = Math.min(Math.abs(sy - lastSy), 120);
    lastSy = sy;

    const cx = width / 2 + nx * -22;
    const cy = height / 2 + ny * -16;
    const focal = Math.max(width, height) * 0.52;

    ctx.clearRect(0, 0, width, height);
    if (light) {
      return;
    }

    ctx.globalCompositeOperation = "lighter";

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      p.Z -= p.sp * dt + dsy * 0.00028;
      p.tw += p.ts;
      if (p.Z < 0.07) {
        spawn(p, true);
      }

      const sc = 1 / p.Z;
      const x = cx + p.X * focal * sc * 0.55;
      const y = cy + p.Y * focal * sc * 0.55;
      if (x < -80 || x > width + 80 || y < -80 || y > height + 80) {
        spawn(p, true);
        continue;
      }

      const fade =
        clamp((1.05 - p.Z) / 0.25, 0, 1) * clamp((p.Z - 0.07) / 0.12, 0, 1);
      const alpha = p.a * fade * (0.75 + 0.25 * Math.sin(p.tw));
      if (alpha < 0.006) {
        continue;
      }

      const radius = Math.min(p.r * Math.pow(sc, 0.92), p.tier === 2 ? 78 : 34);
      if (p.tier === 2) {
        const grad = ctx.createRadialGradient(x, y, radius * 0.15, x, y, radius);
        grad.addColorStop(0, `rgba(255,106,26,${alpha * 0.42})`);
        grad.addColorStop(0.78, `rgba(184,62,0,${alpha * 0.58})`);
        grad.addColorStop(1, "rgba(184,62,0,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, 6.2832);
        ctx.fill();
      } else {
        const outer = radius * (p.tier === 1 ? 3.1 : 2.6);
        const grad = ctx.createRadialGradient(x, y, 0, x, y, outer);
        const g = p.tier === 1 ? 168 : 196;
        const b = p.tier === 1 ? 110 : 148;
        grad.addColorStop(0, `rgba(255,${g},${b},${alpha})`);
        grad.addColorStop(0.24, `rgba(255,106,26,${alpha * 0.72})`);
        grad.addColorStop(1, "rgba(184,62,0,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, outer, 0, 6.2832);
        ctx.fill();
      }
    }
  }

  return { size, frame };
}

const WORKER_SCRIPT = `"use strict";
const createEngine = (canvas) => {
  const ctx = canvas.getContext("2d");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let particles = [], width = 1, height = 1, lastT = 0, lastSy = 0;
  function spawn(p, far) {
    p.X = Math.random() * 2 - 1;
    p.Y = Math.random() * 2 - 1;
    p.Z = far ? 0.92 + Math.random() * 0.2 : 0.08 + Math.random() * 0.95;
  }
  function size(w, h, dpr) {
    if (!ctx) return;
    width = w; height = h;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(clamp((w * h) / 9500, 48, 150));
    particles = Array.from({ length: count }, () => {
      const k = Math.random();
      const tier = k < 0.62 ? 0 : k < 0.9 ? 1 : 2;
      const p = {
        tier,
        r: tier === 0 ? 0.9 + Math.random() * 1.1 : tier === 1 ? 2.0 + Math.random() * 2.4 : 6.5 + Math.random() * 6.5,
        sp: 0.00055 + Math.random() * 0.001,
        tw: Math.random() * 6.2832,
        ts: 0.008 + Math.random() * 0.018,
        a: tier === 2 ? 0.14 + Math.random() * 0.14 : 0.45 + Math.random() * 0.35,
        X: 0, Y: 0, Z: 1
      };
      spawn(p, false);
      return p;
    });
  }
  function frame(now, nx, ny, sy, light) {
    if (!ctx) return;
    const dt = Math.min((now - lastT) / 16.7 || 1, 3);
    lastT = now || lastT;
    const dsy = Math.min(Math.abs(sy - lastSy), 120);
    lastSy = sy;
    const cx = width / 2 + nx * -22;
    const cy = height / 2 + ny * -16;
    const focal = Math.max(width, height) * 0.52;
    ctx.clearRect(0, 0, width, height);
    if (light) return;
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      p.Z -= p.sp * dt + dsy * 0.00028;
      p.tw += p.ts;
      if (p.Z < 0.07) spawn(p, true);
      const sc = 1 / p.Z;
      const x = cx + p.X * focal * sc * 0.55;
      const y = cy + p.Y * focal * sc * 0.55;
      if (x < -80 || x > width + 80 || y < -80 || y > height + 80) { spawn(p, true); continue; }
      const fade = clamp((1.05 - p.Z) / 0.25, 0, 1) * clamp((p.Z - 0.07) / 0.12, 0, 1);
      const alpha = p.a * fade * (0.75 + 0.25 * Math.sin(p.tw));
      if (alpha < 0.006) continue;
      const radius = Math.min(p.r * Math.pow(sc, 0.92), p.tier === 2 ? 78 : 34);
      if (p.tier === 2) {
        const grad = ctx.createRadialGradient(x, y, radius * 0.15, x, y, radius);
        grad.addColorStop(0, "rgba(255,106,26," + (alpha * 0.42) + ")");
        grad.addColorStop(0.78, "rgba(184,62,0," + (alpha * 0.58) + ")");
        grad.addColorStop(1, "rgba(184,62,0,0)");
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(x, y, radius, 0, 6.2832); ctx.fill();
      } else {
        const outer = radius * (p.tier === 1 ? 3.1 : 2.6);
        const grad = ctx.createRadialGradient(x, y, 0, x, y, outer);
        const g = p.tier === 1 ? 168 : 196;
        const b = p.tier === 1 ? 110 : 148;
        grad.addColorStop(0, "rgba(255," + g + "," + b + "," + alpha + ")");
        grad.addColorStop(0.24, "rgba(255,106,26," + (alpha * 0.72) + ")");
        grad.addColorStop(1, "rgba(184,62,0,0)");
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(x, y, outer, 0, 6.2832); ctx.fill();
      }
    }
  }
  return { size, frame };
};
let engine = null;
self.onmessage = (ev) => {
  const d = ev.data;
  if (d.k === 99) engine = createEngine(d.canvas);
  else if (d.k === 1 && engine) engine.size(d.w, d.h, d.dpr);
  else if (engine) engine.frame(d.t, d.nx, d.ny, d.sy, d.light);
};`;

interface NavigatorConnectionLike {
  saveData?: boolean;
  effectiveType?: string;
}

export function AmbientBackground() {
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
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (isConstrained) {
      return;
    }

    let worker: Worker | null = null;
    let workerUrl: string | null = null;
    let fallbackEngine: ReturnType<typeof createBokehEngine> | null = null;
    let rafId = 0;
    let lastWidth = window.innerWidth;
    let lastHeight = window.innerHeight;
    let pointerNx = 0;
    let pointerNy = 0;
    let isLight = document.documentElement.dataset.theme === "light";

    const getDpr = () => Math.min(window.devicePixelRatio || 1, 1.5);

    try {
      if (
        typeof canvas.transferControlToOffscreen === "function" &&
        typeof Worker !== "undefined" &&
        typeof OffscreenCanvas !== "undefined"
      ) {
        const blob = new Blob([WORKER_SCRIPT], { type: "text/javascript" });
        workerUrl = URL.createObjectURL(blob);
        worker = new Worker(workerUrl);
        const offscreen = canvas.transferControlToOffscreen();
        worker.postMessage({ k: 99, canvas: offscreen }, [offscreen]);
      }
    } catch {
      worker = null;
      if (workerUrl) {
        URL.revokeObjectURL(workerUrl);
        workerUrl = null;
      }
    }

    if (!worker) {
      fallbackEngine = createBokehEngine(canvas);
    }

    function sendSize(w: number, h: number) {
      const dpr = getDpr();
      if (worker) {
        worker.postMessage({ k: 1, w, h, dpr });
      } else if (fallbackEngine) {
        fallbackEngine.size(w, h, dpr);
      }
    }

    function sendFrame(now: number) {
      if (worker) {
        worker.postMessage({
          k: 2,
          t: now,
          nx: pointerNx,
          ny: pointerNy,
          sy: window.scrollY,
          light: isLight,
        });
      } else if (fallbackEngine) {
        fallbackEngine.frame(now, pointerNx, pointerNy, window.scrollY, isLight);
      }
    }

    sendSize(lastWidth, lastHeight);
    sendFrame(performance.now());

    function handleResize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w === lastWidth && Math.abs(h - lastHeight) < 140) {
        return;
      }
      lastWidth = w;
      lastHeight = h;
      sendSize(w, h);
      if (motionQuery.matches) {
        sendFrame(performance.now());
      }
    }

    function handlePointerMove(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      pointerNx = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointerNy = (event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    }

    function loop(now: number) {
      if (!document.hidden && !motionQuery.matches) {
        sendFrame(now);
      }
      if (!motionQuery.matches) {
        rafId = window.requestAnimationFrame(loop);
      }
    }

    if (!motionQuery.matches) {
      rafId = window.requestAnimationFrame(loop);
    }

    const themeObserver = new MutationObserver(() => {
      isLight = document.documentElement.dataset.theme === "light";
      sendFrame(performance.now());
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    function handleMotionChange() {
      if (motionQuery.matches) {
        if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        sendFrame(performance.now());
      } else if (rafId === 0) {
        rafId = window.requestAnimationFrame(loop);
      }
    }

    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      motionQuery.removeEventListener("change", handleMotionChange);
      themeObserver.disconnect();
      if (worker) {
        worker.terminate();
      }
      if (workerUrl) {
        URL.revokeObjectURL(workerUrl);
      }
    };
  }, []);

  return (
    <>
      <div aria-hidden="true" className="obsidian-bg">
        <div className="obsidian-orb obsidian-orb-1" />
        <div className="obsidian-orb obsidian-orb-2" />
        <div className="obsidian-orb obsidian-orb-3" />
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      </div>
      <div aria-hidden="true" className="obsidian-grain" />
    </>
  );
}
