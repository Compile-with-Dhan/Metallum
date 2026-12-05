"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/content/site";

export function DesktopNav({ navItems }: { navItems: NavItem[] }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary navigation"
      className="hidden items-center gap-6 md:flex"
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
                ? "text-[14px] font-semibold text-[var(--color-text)] underline decoration-[var(--color-accent)] decoration-2 underline-offset-8"
                : "text-[14px] font-normal text-[var(--color-muted)] hover:text-[var(--color-text)]"
            }
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
