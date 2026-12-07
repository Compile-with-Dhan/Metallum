"use client";

import dynamic from "next/dynamic";

const ParticleCanvas = dynamic(() => import("./ParticleCanvas"), {
  ssr: false,
});

export function LabView() {
  return (
    <div className="relative min-h-[75vh]">
      <ParticleCanvas />
      <div className="relative z-10 inline-block rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-[12px] text-[var(--color-muted)]">
        LAB // METALLUM PARTICLE WORDMARK
      </div>
    </div>
  );
}
