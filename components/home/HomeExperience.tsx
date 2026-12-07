"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  SHAPE_ORDER,
  setActiveShape,
  useParticleStore,
} from "@/lib/particle-store";

const ParticleCanvas = dynamic(() => import("../scene/ParticleCanvas"), {
  ssr: false,
});

export function HomeExperience() {
  const [mounted, setMounted] = useState(false);
  const [shifted, setShifted] = useState(false);
  const { targetShape } = useParticleStore();

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setMounted(true);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="relative min-h-[75vh]">
      {mounted ? (
        <ParticleCanvas offsetX={shifted ? 220 : 0} showStats={false} />
      ) : null}

      <div className="relative z-10 flex flex-wrap items-center gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
        {SHAPE_ORDER.map((shape) => {
          const isSelected = targetShape === shape;
          return (
            <button
              key={shape}
              type="button"
              onClick={() => setActiveShape(shape)}
              className={
                isSelected
                  ? "min-h-11 rounded-[6px] bg-[var(--color-accent)] px-3 py-1.5 font-mono text-[12px] font-semibold uppercase text-[var(--color-accent-text)]"
                  : "min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1.5 font-mono text-[12px] uppercase text-[var(--color-text)] hover:border-[var(--color-accent)]"
              }
            >
              {shape}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setShifted((prev) => !prev)}
          className="min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1.5 font-mono text-[12px] uppercase text-[var(--color-muted)] hover:border-[var(--color-text)] hover:text-[var(--color-text)]"
        >
          {shifted ? "center" : "shift right"}
        </button>
      </div>
    </div>
  );
}
