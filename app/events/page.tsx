import type { Metadata } from "next";
import { EventCard } from "@/components/EventCard";
import { eventsContent } from "@/content/events";

export const metadata: Metadata = {
  title: eventsContent.heading,
  description: eventsContent.intro,
};

export default function EventsPage() {
  return (
    <div className="space-y-10 md:space-y-16">
      <header className="max-w-[720px] space-y-3">
        <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)] md:text-[40px]">
          {eventsContent.heading}
        </h1>
        <p className="text-[16px] text-[var(--color-muted)]">
          {eventsContent.intro}
        </p>
      </header>

      {eventsContent.items.length > 0 ? (
        <section className="grid gap-4 sm:grid-cols-2">
          {eventsContent.items.map((event) => (
            <EventCard
              key={event.slug}
              event={event}
              linkLabel={eventsContent.cardLinkLabel}
            />
          ))}
        </section>
      ) : (
        <p className="text-[16px] text-[var(--color-muted)]">
          {eventsContent.emptyMessage}
        </p>
      )}
    </div>
  );
}
