"use client";

import { useCallback, useEffect, useState } from "react";
import { SunThemeToggle } from "@/components/lab/SunThemeToggle";

const THEME_STORAGE_KEY = "metallum_theme";

export function ThemeToggleControl({
  lightLabel,
  darkLabel,
}: {
  lightLabel: string;
  darkLabel: string;
}) {
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      try {
        const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
        const light =
          stored === "light" ||
          document.documentElement.dataset.theme === "light";
        if (light) {
          document.documentElement.dataset.theme = "light";
        } else {
          delete document.documentElement.dataset.theme;
        }
        setIsLight(light);
      } catch {
        setIsLight(document.documentElement.dataset.theme === "light");
      }
    });

    function handleStorage(event: StorageEvent) {
      if (event.key !== THEME_STORAGE_KEY) return;
      const nextLight = event.newValue === "light";
      if (nextLight) {
        document.documentElement.dataset.theme = "light";
      } else {
        delete document.documentElement.dataset.theme;
      }
      setIsLight(nextLight);
    }

    window.addEventListener("storage", handleStorage);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const handleToggle = useCallback(() => {
    setIsLight((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.dataset.theme = "light";
      } else {
        delete document.documentElement.dataset.theme;
      }
      try {
        window.localStorage.setItem(
          THEME_STORAGE_KEY,
          next ? "light" : "dark"
        );
      } catch {
        return next;
      }
      return next;
    });
  }, []);

  return (
    <SunThemeToggle
      isLight={isLight}
      onToggle={handleToggle}
      lightLabel={lightLabel}
      darkLabel={darkLabel}
    />
  );
}
