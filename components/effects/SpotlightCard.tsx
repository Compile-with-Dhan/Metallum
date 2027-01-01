"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  bare?: boolean;
}

export function SpotlightCard({
  children,
  className,
  bare = false,
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const rectRef = useRef<{ left: number; top: number } | null>(null);
  const rafRef = useRef<number | null>(null);
  const coordsRef = useRef({ x: 0, y: 0 });

  function updateRect() {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    rectRef.current = {
      left: rect.left,
      top: rect.top + window.scrollY,
    };
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const cached = rectRef.current;
    if (!cached) {
      updateRect();
    }
    const base = rectRef.current;
    if (!base) return;
    coordsRef.current = {
      x: Math.round(event.clientX - base.left),
      y: Math.round(event.clientY - (base.top - window.scrollY)),
    };
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const el = cardRef.current;
      if (!el) return;
      el.style.setProperty("--mx", `${coordsRef.current.x}px`);
      el.style.setProperty("--my", `${coordsRef.current.y}px`);
    });
  }

  return (
    <div
      ref={cardRef}
      onPointerEnter={updateRect}
      onPointerMove={handlePointerMove}
      className={cn(
        bare
          ? "spotlight-host relative overflow-hidden"
          : "glass-panel glass-panel-hover spotlight-host overflow-hidden rounded-2xl",
        className
      )}
    >
      <div aria-hidden="true" className="card-spotlight" />
      <div className="relative z-10 h-full min-w-0">{children}</div>
    </div>
  );
}
