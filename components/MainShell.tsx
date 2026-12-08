"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

export function MainShell({
  hasStageOnHome = false,
  isAdmin = false,
  children,
}: {
  hasStageOnHome?: boolean;
  isAdmin?: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const isStageRoute =
    (pathname === "/" && hasStageOnHome) ||
    ((pathname === "/admin-login" || pathname === "/lab") && isAdmin);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className={
        isStageRoute
          ? "relative z-20 w-full flex-1 outline-none"
          : "relative z-20 mx-auto w-full max-w-[1100px] flex-1 px-4 pb-10 pt-20 outline-none md:pb-16 md:pt-24"
      }
    >
      {children}
    </main>
  );
}
