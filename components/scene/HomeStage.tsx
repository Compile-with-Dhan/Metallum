"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { SCENES } from "@/lib/scenes";
import { useScene } from "@/lib/use-scene";
import { CanvasErrorBoundary } from "./CanvasErrorBoundary";
import { SceneHud } from "./SceneHud";

const ParticleCanvas = dynamic(() => import("./ParticleCanvas"), {
  ssr: false,
});

interface NetworkConnection {
  saveData?: boolean;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

type NavigatorWithConnection = Navigator & {
  connection?: NetworkConnection;
};

function hasWebGLSupport(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") || canvas.getContext("webgl")
    );
  } catch {
    return false;
  }
}

type EnvSupport = "pending" | "canvas" | "fallback";

export function HomeStage({ comingSoon = false }: { comingSoon?: boolean }) {
  const [envSupport, setEnvSupport] = useState<EnvSupport>("pending");
  const [canvasFailed, setCanvasFailed] = useState(false);
  const { sceneIndex, scene, morph } = useScene();

  const triggerFallback = useCallback(() => {
    setCanvasFailed(true);
  }, []);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const conn = (navigator as NavigatorWithConnection).connection;

    function evaluate() {
      const reduced = motionQuery.matches;
      const saveData = Boolean(conn?.saveData);
      const webgl = hasWebGLSupport();
      setEnvSupport(reduced || saveData || !webgl ? "fallback" : "canvas");
    }

    const rafId = window.requestAnimationFrame(evaluate);
    motionQuery.addEventListener("change", evaluate);
    conn?.addEventListener?.("change", evaluate);

    return () => {
      window.cancelAnimationFrame(rafId);
      motionQuery.removeEventListener("change", evaluate);
      conn?.removeEventListener?.("change", evaluate);
    };
  }, []);

  const isDimmed =
    !comingSoon && (scene.id === "events" || scene.id === "sponsors");
  const showFallback = canvasFailed || envSupport === "fallback";
  const showCanvas = !canvasFailed && envSupport === "canvas";

  return (
    <>
      {showCanvas ? (
        <div
          aria-hidden="true"
          className={
            isDimmed
              ? "pointer-events-none fixed inset-0 z-0 opacity-35 transition-opacity duration-500"
              : "pointer-events-none fixed inset-0 z-0 opacity-100 transition-opacity duration-500"
          }
        >
          <CanvasErrorBoundary onError={triggerFallback}>
            <ParticleCanvas
              sceneIndex={comingSoon ? 0 : sceneIndex}
              morph={comingSoon ? 0 : morph}
              showStats={false}
              onError={triggerFallback}
            />
          </CanvasErrorBoundary>
        </div>
      ) : showFallback ? (
        <div
          aria-hidden="true"
          className={
            isDimmed
              ? "pointer-events-none fixed inset-0 z-0 opacity-25 transition-opacity duration-500"
              : "pointer-events-none fixed inset-0 z-0 opacity-60 transition-opacity duration-500"
          }
        >
          <Image
            src="/images/scene-01-fallback.webp"
            alt=""
            fill
            sizes="100vw"
            priority={false}
            className="object-cover"
          />
        </div>
      ) : null}

      {!comingSoon ? (
        <SceneHud activeScene={comingSoon ? SCENES[0] : scene} />
      ) : null}
    </>
  );
}
