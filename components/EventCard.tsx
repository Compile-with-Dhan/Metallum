import Image from "next/image";
import Link from "next/link";
import type { EventItem } from "@/content/events";

interface EventCardProps {
  event: EventItem;
  linkLabel: string;
}

export function EventCard({ event, linkLabel }: EventCardProps) {
  const isContain = event.imageFit === "contain";
  const isSvg = event.image.endsWith(".svg");

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] transition-[transform,border-color] duration-150 ease-out hover:-translate-y-0.5 hover:border-[var(--color-text)]">
      <div>
        <div
          className={
            isContain
              ? "relative aspect-[16/9] overflow-hidden border-b border-[var(--color-border)] bg-[#1C1917]"
              : "relative aspect-[16/9] overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-surface)]"
          }
        >
          <Image
            src={event.image}
            alt={event.imageAlt}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            unoptimized={isSvg}
            className={
              isContain
                ? "object-contain p-1 transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                : "object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
            }
          />
        </div>

        <div className="space-y-2 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[14px]">
            <span className="font-semibold text-[var(--color-accent)]">
              {event.category}
            </span>
            <span className="text-[var(--color-muted)]">{event.dateTime}</span>
          </div>
          <h3 className="text-[20px] font-semibold leading-snug text-[var(--color-text)]">
            {event.name}
          </h3>
          <p className="text-[14px] text-[var(--color-muted)]">
            {event.summary}
          </p>
        </div>
      </div>

      <div className="px-5 pb-5">
        <Link
          href={`/events/${event.slug}`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-[6px] border border-[var(--color-border)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)] hover:-translate-y-0.5 hover:border-[var(--color-text)] hover:bg-[var(--color-surface)]"
        >
          <span>{linkLabel}</span>
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-150 group-hover:translate-x-0.5"
          >
            →
          </span>
        </Link>
      </div>
    </article>
  );
}
