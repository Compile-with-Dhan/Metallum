"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

export function TopBarShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  const isStageRoute = pathname === "/" || pathname === "/lab";

  useEffect(() => {
    if (isStageRoute) return;

    function updateScroll() {
      setScrolled(window.scrollY > 24);
    }

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, [isStageRoute]);

  if (isStageRoute) {
    return null;
  }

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
