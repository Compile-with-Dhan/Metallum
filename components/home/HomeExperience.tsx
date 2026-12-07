"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const ParticleCanvas = dynamic(() => import("../scene/ParticleCanvas"), {
  ssr: false,
});

export function HomeExperience() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setMounted(true);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="relative min-h-[75vh]">
      {mounted ? (
        <ParticleCanvas sceneIndex={0} morph={0} showStats={false} />
      ) : null}

      <div className="relative z-10 inline-block rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-[12px] text-[var(--color-muted)]">
        ADMIN PREVIEW // V4 PARTICLE STAGE
      </div>
    </div>
  );
}
