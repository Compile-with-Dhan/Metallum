"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/content/site";

export function DesktopNav({
  navItems,
  hasStageOnHome,
  isAdmin,
}: {
  navItems: NavItem[];
  hasStageOnHome: boolean;
  isAdmin: boolean;
}) {
  const pathname = usePathname();
  const isStageRoute =
    (pathname === "/" && hasStageOnHome) ||
    ((pathname === "/admin-login" || pathname === "/lab") && isAdmin);

  if (isStageRoute) {
    return null;
  }

  return (
    <nav
      aria-label="Primary navigation"
      className="hidden items-center gap-1 lg:flex"
    >
      {navItems.map((item) => {
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={
              isActive
                ? "whitespace-nowrap rounded-[4px] px-2.5 py-1.5 font-mono text-[13px] font-semibold text-[var(--color-accent)]"
                : "whitespace-nowrap rounded-[4px] px-2.5 py-1.5 font-mono text-[13px] font-normal text-[var(--color-muted)] hover:text-[var(--color-text)]"
            }
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
