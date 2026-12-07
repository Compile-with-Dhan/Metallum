import type { Metadata } from "next";
import Link from "next/link";
import { EventCard } from "@/components/EventCard";
import { eventsContent } from "@/content/events";

export const metadata: Metadata = {
  title: eventsContent.heading,
  description: eventsContent.intro,
};

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const activeCategory = category?.trim() || "";

  const categories = Array.from(
    new Set(eventsContent.items.map((event) => event.category))
  );

  const filteredEvents = activeCategory
    ? eventsContent.items.filter(
        (event) =>
          event.category.toLowerCase() === activeCategory.toLowerCase()
      )
    : eventsContent.items;

  return (
    <div className="space-y-10 md:space-y-16">
      <header className="card-3d rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-6">
        <div className="max-w-[720px] space-y-4">
          <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)] md:text-[40px]">
            {eventsContent.heading}
          </h1>
          <p className="text-[16px] text-[var(--color-muted)]">
            {eventsContent.intro}
          </p>

          {eventsContent.items.length > 0 ? (
            <nav
              aria-label={eventsContent.filterLabel}
              className="flex flex-wrap gap-2 pt-2"
            >
            <Link
              href="/events"
              aria-current={!activeCategory ? "page" : undefined}
              className={
                !activeCategory
                  ? "btn-3d-primary inline-flex min-h-11 items-center rounded-[6px] bg-[var(--color-accent)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent-text)]"
                  : "btn-3d-secondary inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)]"
              }
            >
              {eventsContent.allCategoriesLabel}
            </Link>
            {categories.map((cat) => {
              const isSelected =
                activeCategory.toLowerCase() === cat.toLowerCase();
              return (
                <Link
                  key={cat}
                  href={`/events?category=${encodeURIComponent(cat)}`}
                  aria-current={isSelected ? "page" : undefined}
                  className={
                    isSelected
                      ? "btn-3d-primary inline-flex min-h-11 items-center rounded-[6px] bg-[var(--color-accent)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent-text)]"
                      : "btn-3d-secondary inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)]"
                  }
                >
                  {cat}
                </Link>
              );
            })}
          </nav>
        ) : null}
        </div>
      </header>

      {filteredEvents.length > 0 ? (
        <section className="grid gap-4 sm:grid-cols-2">
          {filteredEvents.map((event) => (
            <EventCard
              key={event.slug}
              event={event}
              linkLabel={eventsContent.cardLinkLabel}
            />
          ))}
        </section>
      ) : (
        <div className="space-y-3">
          <p className="text-[16px] text-[var(--color-muted)]">
            {eventsContent.items.length === 0
              ? eventsContent.emptyMessage
              : eventsContent.noCategoryMatches}
          </p>
          {eventsContent.items.length > 0 && activeCategory ? (
            <Link
              href="/events"
              className="inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)] hover:border-[var(--color-text)]"
            >
              {eventsContent.allCategoriesLabel}
            </Link>
          ) : null}
        </div>
      )}
    </div>
  );
}
