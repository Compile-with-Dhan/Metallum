"use client";

import dynamic from "next/dynamic";
import { SCENES } from "@/lib/scenes";
import { useScene } from "@/lib/use-scene";

const ParticleCanvas = dynamic(() => import("./ParticleCanvas"), {
  ssr: false,
});

const SCENE_SHAPES: Record<string, string> = {
  home: "Shape 01 · METALLUM Wordmark",
  about: "Shape 02 · Crystal Lattice (rotating)",
  events: "Shape 03 · Procedural Spur Gear",
  sponsors: "Shape 04 · Smelted Ingot Bar",
  team: "Shape 05 · Calmer METALLUM Wordmark",
  stay: "Shape 06 · Drifting Cloud",
};

export function LabView() {
  const { sceneIndex, scene, morph } = useScene();

  return (
    <div className="relative space-y-8">
      <ParticleCanvas sceneIndex={sceneIndex} morph={morph} />

      <div className="pointer-events-none fixed bottom-3 left-3 z-40 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-[12px] text-[var(--color-text)]">
        SCENE {String(sceneIndex + 1).padStart(2, "0")} /{" "}
        {String(SCENES.length).padStart(2, "0")} · {scene.id.toUpperCase()} ·
        morph {morph.toFixed(2)}
      </div>

      <div className="relative z-10 space-y-6">
        {SCENES.map((item) => (
          <section
            key={item.id}
            id={item.id}
            data-scene={item.id}
            className="flex min-h-[85vh] flex-col justify-between rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:max-w-[360px]"
          >
            <div className="space-y-2">
              <p className="font-mono text-[12px] text-[var(--color-accent)]">
                {item.label}
              </p>
              <h2 className="font-display text-[28px] font-bold uppercase leading-none text-[var(--color-text)]">
                {SCENE_SHAPES[item.id] ?? item.label}
              </h2>
            </div>
            <p className="font-mono text-[12px] text-[var(--color-muted)]">
              Scroll to morph into the next metallurgy shape.
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
