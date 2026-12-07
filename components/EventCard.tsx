import Image from "next/image";
import Link from "next/link";
import type { EventItem } from "@/content/events";
import { TiltCard } from "./TiltCard";

interface EventCardProps {
  event: EventItem;
  linkLabel: string;
}

export function EventCard({ event, linkLabel }: EventCardProps) {
  const isContain = event.imageFit === "contain";
  const isSvg = event.image.endsWith(".svg");

  return (
    <TiltCard>
      <article className="card-3d group flex h-full flex-col justify-between overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)]">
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

          <div className="space-y-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[14px]">
              <span className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 text-[14px] font-semibold text-[var(--color-accent)]">
                {event.category}
              </span>
              <span className="tabular-nums text-[var(--color-muted)]">
                {event.dateTime}
              </span>
            </div>
            <h3 className="text-[20px] font-semibold leading-snug text-[var(--color-text)]">
              {event.name}
            </h3>
            <p className="text-[14px] text-[var(--color-muted)]">
              {event.summary}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-3">
          <Link
            href={`/events/${event.slug}`}
            className="btn-3d-secondary inline-flex min-h-11 items-center gap-1.5 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)]"
          >
            <span>{linkLabel}</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-150 group-hover:translate-x-0.5"
            >
              →
            </span>
          </Link>
          <span className="text-[14px] font-semibold tabular-nums text-[var(--color-muted)]">
            {event.prize}
          </span>
        </div>
      </article>
    </TiltCard>
  );
}
