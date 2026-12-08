"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";

export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;
    let rafId = 0;
    let isPaused = false;
    let styleObserver: MutationObserver | null = null;

    function isOverflowLocked(): boolean {
      return (
        document.documentElement.style.overflow === "hidden" ||
        document.body.style.overflow === "hidden"
      );
    }

    function syncScrollLock() {
      if (!lenis) return;
      const locked = isOverflowLocked();
      if (locked && !isPaused) {
        lenis.stop();
        isPaused = true;
      } else if (!locked && isPaused) {
        lenis.start();
        isPaused = false;
      }
    }

    function stopLenis() {
      if (styleObserver) {
        styleObserver.disconnect();
        styleObserver = null;
      }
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
      syncScrollLock();

      styleObserver = new MutationObserver(syncScrollLock);
      styleObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["style"],
      });
      styleObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ["style"],
      });

      const raf = (time: number) => {
        if (!isPaused) {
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
