"use client";

import { useState } from "react";
import { EventCard } from "@/components/EventCard";
import { eventsContent, type EventCategory } from "@/content/events";

export function EventsPanel() {
  const [activeCategory, setActiveCategory] = useState<EventCategory>(
    eventsContent.categories[0] ?? "Main Events"
  );

  const visibleEvents = eventsContent.items.filter(
    (item) => item.category === activeCategory
  );

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label={eventsContent.filterLabel}
        className="flex flex-wrap gap-2 border-b border-[var(--color-border)] pb-4"
      >
        {eventsContent.categories.map((category) => {
          const isSelected = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveCategory(category)}
              className={
                isSelected
                  ? "min-h-11 rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-4 py-2 font-mono text-[13px] font-semibold text-[var(--color-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
                  : "min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 font-mono text-[13px] font-semibold text-[var(--color-muted)] hover:border-[var(--color-text)] hover:text-[var(--color-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
              }
            >
              {category}
            </button>
          );
        })}
      </div>

      {visibleEvents.length > 0 ? (
        <div
          role="tabpanel"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          {visibleEvents.map((event) => (
            <EventCard
              key={event.slug}
              event={event}
              linkLabel={eventsContent.cardLinkLabel}
            />
          ))}
        </div>
      ) : (
        <div
          role="tabpanel"
          className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-5"
        >
          <p className="text-[14px] text-[var(--color-muted)]">
            {eventsContent.items.length === 0
              ? eventsContent.emptyMessage
              : eventsContent.noCategoryMatches}
          </p>
        </div>
      )}
    </div>
  );
}
