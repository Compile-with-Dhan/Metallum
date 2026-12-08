"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

export function TopBarShell({
  hasStageOnHome = false,
  isAdmin = false,
  children,
}: {
  hasStageOnHome?: boolean;
  isAdmin?: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function updateScroll() {
      setScrolled(window.scrollY > 24);
    }

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  const isStageRoute =
    (pathname === "/" && hasStageOnHome) ||
    ((pathname === "/admin-login" || pathname === "/lab") && isAdmin);
  const isTransparent = (pathname === "/" || isStageRoute) && !scrolled;

  return (
    <header
      className={
        isTransparent
          ? "fixed inset-x-0 top-0 z-40 border-b border-transparent bg-transparent transition-colors duration-200"
          : "fixed inset-x-0 top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-bg)] transition-colors duration-200"
      }
    >
      {children}
    </header>
  );
}
