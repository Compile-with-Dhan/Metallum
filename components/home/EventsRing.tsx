"use client";

import { useState } from "react";
import { EventCard } from "@/components/EventCard";
import { eventsContent, type EventItem } from "@/content/events";
import { Orbit } from "./Orbit";


export function EventsRing({ events = eventsContent.items }: { events?: EventItem[] }) {
  const [category, setCategory] = useState<string>("All");
  const list = category === "All" ? events : events.filter((e) => e.category === category);

  return (
    <div className="space-y-4">
      <div role="group" aria-label={eventsContent.filterLabel} className="flex flex-wrap justify-center gap-2">
        {["All", ...eventsContent.categories].map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
            className={`min-h-11 rounded-full border px-5 text-[13px] font-semibold backdrop-blur-md ${category === c ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-text)] shadow-[0_0_24px_rgba(65,105,225,0.55)]" : "border-[var(--color-border)] bg-[var(--color-surface-glass)] text-[var(--color-muted)]"}`}
          >
            {c}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="text-center text-[var(--color-muted)]">
          {events.length === 0 ? eventsContent.emptyMessage : eventsContent.noCategoryMatches}
        </p>
      ) : null}

      <Orbit
        key={category}
        label="Events"
        items={list.map((event) => ({
          key: event.slug,
          node: (
            <div className="grid rounded-[18px] border border-[var(--color-border)] bg-[var(--color-surface)] p-2 shadow-[0_24px_40px_-16px_rgba(65,105,225,0.55)] [&_img]:max-h-36 [&_img]:object-cover">
              <EventCard event={event} questCode={event.questCode} linkLabel={eventsContent.cardLinkLabel} />
            </div>
          ),
        }))}
      />
    </div>
  );
}
