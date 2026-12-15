"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { EventCard } from "@/components/EventCard";
import type { EventItem } from "@/content/events";

interface EventsCatalogViewProps {
  items: EventItem[];
  categories: readonly string[];
  categoryNotes: Record<string, string>;
  heading: string;
  intro: string;
  filterLabel: string;
  allCategoriesLabel: string;
  cardLinkLabel: string;
  noCategoryMatches: string;
  emptyMessage: string;
  activeCategoryOverride?: string;
}

export function EventsCatalogView({
  items,
  categories,
  categoryNotes,
  heading,
  intro,
  filterLabel,
  allCategoriesLabel,
  cardLinkLabel,
  noCategoryMatches,
  emptyMessage,
  activeCategoryOverride = "",
}: EventsCatalogViewProps) {
  const activeCategory = activeCategoryOverride.trim();
  const filteredEvents = activeCategory
    ? items.filter(
        (event) =>
          event.category.toLowerCase() === activeCategory.toLowerCase()
      )
    : items;

  return (
    <div className="w-full min-w-0 space-y-10 md:space-y-16">
      <header className="card-3d rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-4 sm:p-6">
        <div className="max-w-[720px] space-y-4">
          <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)] md:text-[40px]">
            {heading}
          </h1>
          <p className="text-[16px] text-[var(--color-muted)]">{intro}</p>

          {items.length > 0 ? (
            <nav
              aria-label={filterLabel}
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
                {allCategoriesLabel} ({items.length})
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
            const groupItems = items.filter((event) => event.category === cat);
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
                        linkLabel={cardLinkLabel}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-[14px] text-[var(--color-muted)]">
                    {noCategoryMatches}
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
              linkLabel={cardLinkLabel}
            />
          ))}
        </section>
      ) : (
        <div className="space-y-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-6">
          <p className="text-[16px] text-[var(--color-muted)]">
            {items.length === 0 ? emptyMessage : noCategoryMatches}
          </p>
          {items.length > 0 && activeCategory ? (
            <Link
              href="/events"
              className="btn-3d-secondary inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)]"
            >
              {allCategoriesLabel}
            </Link>
          ) : null}
        </div>
      )}
    </div>
  );
}

export function EventsCatalogClient(
  props: Omit<EventsCatalogViewProps, "activeCategoryOverride">
) {
  const searchParams = useSearchParams();
  const category = searchParams.get("category") ?? "";
  return <EventsCatalogView {...props} activeCategoryOverride={category} />;
}
