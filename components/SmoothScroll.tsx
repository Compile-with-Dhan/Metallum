"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";

export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;
    let rafId = 0;
    let isPaused = false;

    function stopLenis() {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (lenis) {
        lenis.destroy();
        lenis = null;
      }
      isPaused = false;
    }

    function startLenis() {
      if (mediaQuery.matches || lenis) return;

      const instance = new Lenis({
        anchors: true,
      });
      lenis = instance;

      const raf = (time: number) => {
        const scrollLocked =
          document.documentElement.style.overflow === "hidden" ||
          document.body.style.overflow === "hidden";

        if (scrollLocked) {
          if (!isPaused) {
            instance.stop();
            isPaused = true;
          }
        } else {
          if (isPaused) {
            instance.start();
            isPaused = false;
          }
          instance.raf(time);
        }

        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    }

    function handleMotionChange() {
      if (mediaQuery.matches) {
        stopLenis();
      } else {
        startLenis();
      }
    }

    startLenis();
    mediaQuery.addEventListener("change", handleMotionChange);

    return () => {
      mediaQuery.removeEventListener("change", handleMotionChange);
      stopLenis();
    };
  }, []);

  return <>{children}</>;
}
