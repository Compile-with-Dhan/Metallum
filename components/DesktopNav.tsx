"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/content/site";

export function DesktopNav({ navItems }: { navItems: NavItem[] }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary navigation"
      className="hidden min-w-0 items-center gap-3.5 lg:flex xl:gap-6"
    >
      {navItems.map((item) => {
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const visibilityClass = item.href === "/" ? "hidden xl:inline-flex" : "inline-flex";

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={
              isActive
                ? `${visibilityClass} group relative shrink-0 whitespace-nowrap py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-text)] xl:text-[12px] xl:tracking-[0.14em]`
                : `${visibilityClass} group relative shrink-0 whitespace-nowrap py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-muted)] hover:text-[var(--color-text)] xl:text-[12px] xl:tracking-[0.14em]`
            }
          >
            {item.label}
            <span
              aria-hidden="true"
              className={
                isActive
                  ? "absolute inset-x-0 -bottom-1 h-[2px] rounded-full bg-[var(--color-accent)] shadow-[0_0_8px_var(--color-accent)]"
                  : "absolute inset-x-0 -bottom-1 h-[2px] origin-left scale-x-0 rounded-full bg-[var(--color-accent)] transition-transform duration-200 group-hover:scale-x-100"
              }
            />
          </Link>
        );
      })}
    </nav>
  );
}
