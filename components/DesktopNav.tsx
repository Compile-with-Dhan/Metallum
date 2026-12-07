"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/content/site";

export function DesktopNav({ navItems }: { navItems: NavItem[] }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary navigation"
      className="hidden items-center gap-1 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-1 md:flex"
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
                ? "rounded-[4px] bg-[var(--color-bg)] px-3 py-1.5 text-[14px] font-semibold text-[var(--color-accent)] shadow-[inset_0_-2px_0_0_var(--color-accent)]"
                : "rounded-[4px] px-3 py-1.5 text-[14px] font-normal text-[var(--color-muted)] hover:bg-[var(--color-bg)] hover:text-[var(--color-text)]"
            }
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
