"use client";

import { useCallback, useEffect, useState } from "react";

export const THEME_STORAGE_KEY = "metallum_theme";
const THEME_CHANGE_EVENT = "metallum-theme-change";

function applyThemeToDom(light: boolean): void {
  if (light) {
    document.documentElement.dataset.theme = "light";
  } else {
    delete document.documentElement.dataset.theme;
  }
}

function readStoredLightTheme(): boolean {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "light") return true;
    if (stored === "dark") return false;
  } catch {
    return document.documentElement.dataset.theme === "light";
  }
  return document.documentElement.dataset.theme === "light";
}

export function useTheme(): { isLight: boolean; toggleTheme: () => void } {
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      const light = readStoredLightTheme();
      applyThemeToDom(light);
      setIsLight(light);
    });

    function handleStorage(event: StorageEvent) {
      if (event.key !== THEME_STORAGE_KEY) return;
      const nextLight = event.newValue === "light";
      applyThemeToDom(nextLight);
      setIsLight(nextLight);
    }

    function handleCustomThemeChange() {
      setIsLight(document.documentElement.dataset.theme === "light");
    }

    window.addEventListener("storage", handleStorage);
    window.addEventListener(THEME_CHANGE_EVENT, handleCustomThemeChange);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener(THEME_CHANGE_EVENT, handleCustomThemeChange);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    const nextLight = document.documentElement.dataset.theme !== "light";
    applyThemeToDom(nextLight);
    try {
      window.localStorage.setItem(
        THEME_STORAGE_KEY,
        nextLight ? "light" : "dark"
      );
    } catch {
    }
    setIsLight(nextLight);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, []);

  return { isLight, toggleTheme };
}
