"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { SCENES } from "@/lib/scenes";
import { useScene } from "@/lib/use-scene";
import { SceneHud } from "./SceneHud";

const ParticleCanvas = dynamic(() => import("./ParticleCanvas"), {
  ssr: false,
});

export function HomeStage({ comingSoon = false }: { comingSoon?: boolean }) {
  const [canvasReady, setCanvasReady] = useState(false);
  const { sceneIndex, scene, morph } = useScene();

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setCanvasReady(true);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const isDimmed =
    !comingSoon && (scene.id === "events" || scene.id === "sponsors");

  return (
    <>
      {canvasReady ? (
        <div
          aria-hidden="true"
          className={
            isDimmed
              ? "pointer-events-none fixed inset-0 z-0 opacity-35 transition-opacity duration-500"
              : "pointer-events-none fixed inset-0 z-0 opacity-100 transition-opacity duration-500"
          }
        >
          <ParticleCanvas
            sceneIndex={comingSoon ? 0 : sceneIndex}
            morph={comingSoon ? 0 : morph}
            showStats={false}
          />
        </div>
      ) : null}

      {!comingSoon ? (
        <SceneHud activeScene={comingSoon ? SCENES[0] : scene} />
      ) : null}
    </>
  );
}
