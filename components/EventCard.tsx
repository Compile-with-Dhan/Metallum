import Link from "next/link";
import type { EventItem } from "@/content/events";

interface EventCardProps {
  event: EventItem;
  linkLabel: string;
}

export function EventCard({ event, linkLabel }: EventCardProps) {
  return (
    <article className="flex flex-col justify-between gap-4 rounded-[6px] border border-[var(--color-border)] p-5">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[14px]">
          <span className="font-semibold text-[var(--color-accent)]">
            {event.category}
          </span>
          <span className="text-[var(--color-muted)]">{event.dateTime}</span>
        </div>
        <h3 className="text-[20px] font-semibold leading-snug text-[var(--color-text)]">
          {event.name}
        </h3>
        <p className="text-[14px] text-[var(--color-muted)]">{event.summary}</p>
      </div>

      <div>
        <Link
          href={`/events/${event.slug}`}
          className="inline-block rounded-[6px] border border-[var(--color-border)] px-3 py-1.5 text-[14px] font-semibold text-[var(--color-text)] hover:border-[var(--color-text)]"
        >
          {linkLabel}
        </Link>
      </div>
    </article>
  );
}
