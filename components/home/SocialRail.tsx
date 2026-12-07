import { SocialIcon } from "@/components/SocialIcon";
import { socialContent } from "@/content/social";

export function SocialRail() {
  const activeLinks = socialContent.links.filter(
    (item) => item.href.trim().length > 0
  );

  if (activeLinks.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label={socialContent.navLabel}
      className="fixed right-2.5 top-1/2 z-20 -translate-y-1/2 sm:right-5"
    >
      <ul className="flex flex-col gap-2">
        {activeLinks.map((item) => (
          <li key={item.label} className="relative flex items-center justify-end">
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.label}
              className="group relative inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] transition-colors duration-150 hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] focus-visible:border-[var(--color-accent)] focus-visible:text-[var(--color-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-accent)] md:h-10 md:w-10"
            >
              <SocialIcon platform={item.platform} />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-full top-1/2 mr-2.5 -translate-y-1/2 whitespace-nowrap rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-[12px] text-[var(--color-text)] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                {item.label}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
