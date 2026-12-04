import Link from "next/link";
import { siteContent } from "@/content/site";
import { MobileNav } from "./MobileNav";

export function Header() {
  return (
    <header className="relative border-b border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-4 px-4 py-4">
        <Link
          href="/"
          className="text-[20px] font-semibold tracking-tight text-[var(--color-text)]"
        >
          {siteContent.eventName}
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 md:flex"
        >
          {siteContent.navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[14px] font-normal text-[var(--color-muted)] hover:text-[var(--color-text)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:block">
          <button
            type="button"
            disabled
            className="cursor-not-allowed rounded-[6px] border border-[var(--color-border)] px-4 py-2 text-[14px] font-semibold text-[var(--color-muted)]"
          >
            {siteContent.labels.signIn}
          </button>
        </div>

        <MobileNav
          navItems={siteContent.navItems}
          signInLabel={siteContent.labels.signIn}
          openMenuLabel={siteContent.labels.openMenu}
          closeMenuLabel={siteContent.labels.closeMenu}
        />
      </div>
    </header>
  );
}
