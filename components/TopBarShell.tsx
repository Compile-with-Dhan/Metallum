"use client";

import { useEffect, useState, type ReactNode } from "react";

export function TopBarShell({ children }: { children: ReactNode }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;

    function updateScroll() {
      const y = window.scrollY;
      const shouldHide = y > lastY && y > 260;
      lastY = y;
      setHidden((prev) => (prev === shouldHide ? prev : shouldHide));
    }

    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  return (
    <header
      className={
        hidden
          ? "pointer-events-none fixed inset-x-0 top-0 z-40 -translate-y-[125%] px-3 pt-3 transition-transform duration-300 ease-out sm:px-5 sm:pt-3.5"
          : "fixed inset-x-0 top-0 z-40 translate-y-0 px-3 pt-3 transition-transform duration-300 ease-out sm:px-5 sm:pt-3.5"
      }
    >
      <div className="glass-panel pointer-events-auto mx-auto max-w-[1220px] rounded-2xl">
        {children}
      </div>
    </header>
  );
}
