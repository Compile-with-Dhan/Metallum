"use client";

import { useEffect, useRef } from "react";

// Metallic glow that follows the mouse, plus a magnetic pull on HUD buttons.
export function ForgeCursor() {
  const glowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const glow = glowRef.current;
    if (!glow) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let magnet: HTMLElement | null = null;

    function release() {
      if (magnet) magnet.style.translate = "";
      magnet = null;
    }

    function move(e: PointerEvent) {
      glow!.style.opacity = "1";
      glow!.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;

      const target = (e.target as Element).closest<HTMLElement>(".hud-btn-press");
      if (target !== magnet) release();
      if (!target) return;
      magnet = target;
      const r = target.getBoundingClientRect();
      const dx = (e.clientX - r.left - r.width / 2) * 0.18;
      const dy = (e.clientY - r.top - r.height / 2) * 0.25;
      target.style.translate = `${dx}px ${dy}px`;
    }

    function leave() {
      glow!.style.opacity = "0";
      release();
    }

    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      release();
    };
  }, []);

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[60] opacity-0 mix-blend-screen"
    >
      <div className="h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(65,105,225,0.22),rgba(59,130,246,0.08)_40%,transparent_70%)]" />
    </div>
  );
}
