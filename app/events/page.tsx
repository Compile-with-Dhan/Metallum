import type { Metadata } from "next";
import Link from "next/link";
import { EventCard } from "@/components/EventCard";
import { eventsContent } from "@/content/events";
import { siteContent } from "@/content/site";
import { getPublicEvents } from "@/lib/events";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: eventsContent.heading,
  description: eventsContent.intro,
};

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [{ category }, items] = await Promise.all([
    searchParams,
    getPublicEvents(),
  ]);
  const activeCategory = category?.trim() || "";
  const categories = eventsContent.categories;

  const filteredEvents = activeCategory
    ? items.filter(
        (event) =>
          event.category.toLowerCase() === activeCategory.toLowerCase()
      )
    : items;

  const categoryNotes: Record<string, string> = {
    "Main Events": siteContent.home.mainEventsNote,
    "Pre-Events": siteContent.home.preEventsNote,
  };

  return (
    <div className="w-full min-w-0 space-y-10 md:space-y-16">
      <header className="card-3d rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-4 sm:p-6">
        <div className="max-w-[720px] space-y-4">
          <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)] md:text-[40px]">
            {eventsContent.heading}
          </h1>
          <p className="text-[16px] text-[var(--color-muted)]">
            {eventsContent.intro}
          </p>

          {items.length > 0 ? (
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
                {eventsContent.allCategoriesLabel} ({items.length})
              </Link>
              {categories.map((cat) => {
                const isSelected =
                  activeCategory.toLowerCase() === cat.toLowerCase();
                const count = items.filter(
                  (event) => event.category === cat
                ).length;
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
                    {cat} ({count})
                  </Link>
                );
              })}
            </nav>
          ) : null}
        </div>
      </header>

      {!activeCategory ? (
        <div className="space-y-10">
          {categories.map((cat, index) => {
            const groupItems = items.filter(
              (event) => event.category === cat
            );
            return (
              <section
                key={cat}
                className="space-y-5 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-6"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--color-border)] pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span aria-hidden="true" className="section-index">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
                        {cat}
                      </h2>
                    </div>
                    <p className="text-[14px] text-[var(--color-muted)]">
                      {categoryNotes[cat] ?? ""}
                    </p>
                  </div>
                  <span className="section-index">{groupItems.length}</span>
                </div>

                {groupItems.length > 0 ? (
                  <div className="grid gap-5 sm:grid-cols-2">
                    {groupItems.map((event) => (
                      <EventCard
                        key={event.slug}
                        event={event}
                        questCode={event.questCode}
                        linkLabel={eventsContent.cardLinkLabel}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-[14px] text-[var(--color-muted)]">
                    {eventsContent.noCategoryMatches}
                  </p>
                )}
              </section>
            );
          })}
        </div>
      ) : filteredEvents.length > 0 ? (
        <section className="grid gap-5 sm:grid-cols-2">
          {filteredEvents.map((event) => (
            <EventCard
              key={event.slug}
              event={event}
              questCode={event.questCode}
              linkLabel={eventsContent.cardLinkLabel}
            />
          ))}
        </section>
      ) : (
        <div className="space-y-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-6">
          <p className="text-[16px] text-[var(--color-muted)]">
            {items.length === 0
              ? eventsContent.emptyMessage
              : eventsContent.noCategoryMatches}
          </p>
          {items.length > 0 && activeCategory ? (
            <Link
              href="/events"
              className="btn-3d-secondary inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)]"
            >
              {eventsContent.allCategoriesLabel}
            </Link>
          ) : null}
        </div>
      )}
    </div>
  );
}
