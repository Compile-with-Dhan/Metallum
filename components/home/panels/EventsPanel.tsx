"use client";

import { useState } from "react";
import { EventCard } from "@/components/EventCard";
import {
  eventsContent,
  type EventCategory,
  type EventItem,
} from "@/content/events";
import { SlashDivider } from "./SlashDivider";

export function EventsPanel({
  events = eventsContent.items,
}: {
  events?: EventItem[];
}) {
  const [activeCategory, setActiveCategory] = useState<EventCategory>(
    eventsContent.categories[0] ?? "Main Events"
  );

  const visibleEvents = events.filter(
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
              className="hud-btn-press inline-flex min-h-11"
            >
              <span
                className={
                  isSelected
                    ? "hud-btn-clip inline-flex min-h-11 bg-[var(--color-accent)] p-[1px]"
                    : "hud-btn-clip inline-flex min-h-11 bg-[var(--color-border)] p-[1px] hover:bg-[var(--color-text)]"
                }
              >
                <span
                  className={
                    isSelected
                      ? "hud-btn-clip inline-flex min-h-[42px] items-center bg-[var(--color-bg)] px-4 py-2 font-mono text-[13px] font-semibold text-[var(--color-accent)]"
                      : "hud-btn-clip inline-flex min-h-[42px] items-center bg-[var(--color-bg)] px-4 py-2 font-mono text-[13px] font-semibold text-[var(--color-muted)] hover:text-[var(--color-text)]"
                  }
                >
                  {category}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <SlashDivider />

      {visibleEvents.length > 0 ? (
        <div
          role="tabpanel"
          className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2"
        >
          {visibleEvents.map((event) => (
            <EventCard
              key={event.slug}
              event={event}
              questCode={event.questCode}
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
            {events.length === 0
              ? eventsContent.emptyMessage
              : eventsContent.noCategoryMatches}
          </p>
        </div>
      )}
    </div>
  );
}
