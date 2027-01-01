"use client";

import { useEffect, useState, type ReactNode } from "react";

export function TopBarShell({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function updateScroll() {
      setScrolled(window.scrollY > 24);
    }

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  return (
    <header
      className={
        scrolled
          ? "fixed inset-x-0 top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-bg)] shadow-[inset_0_1px_0_var(--color-specular)] transition-colors duration-200 lg:bg-[var(--color-surface-glass)] lg:backdrop-blur-md"
          : "fixed inset-x-0 top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-bg)] transition-colors duration-200"
      }
    >
      {children}
    </header>
  );
}
