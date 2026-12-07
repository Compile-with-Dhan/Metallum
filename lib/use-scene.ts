"use client";

import { useEffect, useState } from "react";
import { getSceneById, SCENES, type SceneDefinition } from "@/lib/scenes";

export interface SceneState {
  sceneIndex: number;
  scene: SceneDefinition;
  morph: number;
}

const INITIAL_STATE: SceneState = {
  sceneIndex: 0,
  scene: SCENES[0],
  morph: 0,
};

function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function useScene(): SceneState {
  const [state, setState] = useState<SceneState>(INITIAL_STATE);

  useEffect(() => {
    let rafId = 0;

    function measure() {
      const elements = Array.from(
        document.querySelectorAll<HTMLElement>("[data-scene]")
      );
      if (elements.length === 0) {
        setState(INITIAL_STATE);
        return;
      }

      const entries = elements
        .map((el, order) => {
          const rect = el.getBoundingClientRect();
          const scene = getSceneById(el.dataset.scene) ?? SCENES[order] ?? SCENES[0];
          return {
            top: rect.top + window.scrollY,
            scene,
          };
        })
        .sort((a, b) => a.top - b.top);

      const focusY = window.scrollY + window.innerHeight * 0.35;

      if (focusY <= entries[0].top) {
        const first = entries[0].scene;
        setState((prev) =>
          prev.sceneIndex === first.index && prev.morph === 0
            ? prev
            : { sceneIndex: first.index, scene: first, morph: 0 }
        );
        return;
      }

      const lastIndex = entries.length - 1;
      if (focusY >= entries[lastIndex].top) {
        const last = entries[lastIndex].scene;
        setState((prev) =>
          prev.sceneIndex === last.index && prev.morph === 0
            ? prev
            : { sceneIndex: last.index, scene: last, morph: 0 }
        );
        return;
      }

      for (let i = 0; i < lastIndex; i += 1) {
        const current = entries[i];
        const next = entries[i + 1];
        if (focusY >= current.top && focusY < next.top) {
          const span = Math.max(1, next.top - current.top);
          const morph = Math.round(clamp01((focusY - current.top) / span) * 1000) / 1000;
          setState((prev) =>
            prev.sceneIndex === current.scene.index && prev.morph === morph
              ? prev
              : {
                  sceneIndex: current.scene.index,
                  scene: current.scene,
                  morph,
                }
          );
          return;
        }
      }
    }

    function scheduleMeasure() {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        measure();
      });
    }

    measure();
    window.addEventListener("scroll", scheduleMeasure, { passive: true });
    window.addEventListener("resize", scheduleMeasure, { passive: true });

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(scheduleMeasure)
        : null;
    if (resizeObserver && document.body) {
      resizeObserver.observe(document.body);
    }

    return () => {
      window.removeEventListener("scroll", scheduleMeasure);
      window.removeEventListener("resize", scheduleMeasure);
      if (resizeObserver) resizeObserver.disconnect();
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return state;
}
