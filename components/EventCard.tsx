import Image from "next/image";
import Link from "next/link";
import type { EventItem } from "@/content/events";

interface EventCardProps {
  event: EventItem;
  linkLabel: string;
}

export function EventCard({ event, linkLabel }: EventCardProps) {
  const hasPoster = event.image.trim().length > 0;
  const isContain = event.imageFit === "contain";
  const isSvg = event.image.endsWith(".svg");

  return (
    <Link
      href={`/events/${event.slug}`}
      className="group relative block aspect-[4/5] overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] transition-transform duration-200 hover:border-[var(--color-accent)] lg:hover:-translate-y-1"
    >
      {hasPoster ? (
        <Image
          src={event.image}
          alt={event.imageAlt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          unoptimized={isSvg}
          className={
            isContain
              ? "bg-[#0B0D10] object-contain p-2 pb-24 transition-transform duration-300 ease-out group-hover:scale-[1.02]"
              : "object-cover pb-24 transition-transform duration-300 ease-out group-hover:scale-[1.02]"
          }
        />
      ) : (
        <div className="flex h-full items-center justify-center bg-[var(--color-surface)] px-6 pb-24 text-center">
          <p className="font-display text-[28px] font-bold uppercase leading-none text-[var(--color-text)]">
            {event.name}
          </p>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 z-10 space-y-2 border-t border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold uppercase text-[var(--color-accent)]">
            {event.category}
          </span>
          <span className="font-mono text-[11px] tabular-nums text-[var(--color-muted)]">
            {event.dateTime}
          </span>
        </div>

        <h3 className="truncate text-[18px] font-semibold leading-snug text-[var(--color-text)]">
          {event.name}
        </h3>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="font-mono text-[12px] font-semibold text-[var(--color-accent)]">
            {linkLabel}{" "}
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-150 group-hover:translate-x-0.5"
            >
              →
            </span>
          </span>
          <span className="font-mono text-[12px] tabular-nums text-[var(--color-muted)]">
            {event.prize}
          </span>
        </div>
      </div>
    </Link>
  );
}
