"use client";

import { SunThemeToggle } from "@/components/lab/SunThemeToggle";
import { useTheme } from "@/lib/use-theme";

export function ThemeToggleControl({
  lightLabel,
  darkLabel,
}: {
  lightLabel: string;
  darkLabel: string;
}) {
  const { isLight, toggleTheme } = useTheme();

  return (
    <SunThemeToggle
      isLight={isLight}
      onToggle={toggleTheme}
      lightLabel={lightLabel}
      darkLabel={darkLabel}
    />
  );
}
