"use client";

import { SCENES } from "@/lib/scenes";
import { useScene } from "@/lib/use-scene";

export function SceneDebugLabel() {
  const { sceneIndex, scene, morph } = useScene();
  const total = String(SCENES.length).padStart(2, "0");
  const current = String(sceneIndex + 1).padStart(2, "0");

  return (
    <div
      aria-live="off"
      className="pointer-events-none fixed bottom-3 left-3 z-40 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-[12px] text-[var(--color-text)]"
    >
      SCENE {current} / {total} · {scene.id.toUpperCase()} · morph{" "}
      {morph.toFixed(2)}
    </div>
  );
}
