import Image from "next/image";
import Link from "next/link";
import { SpotlightCard } from "@/components/effects/SpotlightCard";
import { eventsContent, type EventItem } from "@/content/events";

interface EventCardProps {
  event: EventItem;
  linkLabel: string;
  questCode?: string;
}

function fieldOrTba(value: string | undefined): string {
  return value && value.trim().length > 0 ? value : "TBA";
}

export function EventCard({ event, linkLabel, questCode }: EventCardProps) {
  const hasPoster = event.image.trim().length > 0;
  const isContain = event.imageFit === "contain";
  const isExternalOrSvg =
    event.image.endsWith(".svg") || !event.image.startsWith("/");
  const tagLabel =
    event.category === "Main Events" ? "Main Event" : "Pre-Event";
  const eventIndex = eventsContent.items.findIndex(
    (item) => item.slug === event.slug
  );
  const resolvedCode =
    questCode ??
    event.questCode ??
    `Q-${String(eventIndex >= 0 ? eventIndex + 1 : 0).padStart(2, "0")}`;

  return (
    <Link
      href={`/events/${event.slug}`}
      className="group block h-full w-full min-w-0 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
    >
      <SpotlightCard className="flex h-full w-full min-w-0 flex-col rounded-2xl">
        <div
          className={
            isExternalOrSvg && event.image.endsWith(".svg")
              ? "relative aspect-[4/3] w-full overflow-hidden border-b border-[var(--color-border)] bg-[#f5f5f4]"
              : "relative aspect-[4/3] w-full overflow-hidden border-b border-[var(--color-border)] bg-[#050507]"
          }
        >
          {hasPoster ? (
            <Image
              src={event.image}
              alt={event.imageAlt || `${event.name} poster`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              unoptimized={isExternalOrSvg}
              className={
                isContain || (isExternalOrSvg && event.image.endsWith(".svg"))
                  ? "object-contain p-2 transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transform-none"
                  : "object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transform-none"
              }
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-[var(--color-surface)] px-4 text-center">
              <p className="font-display text-[24px] font-black uppercase leading-none text-[var(--color-text)]">
                {event.name}
              </p>
            </div>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-[linear-gradient(to_top,rgba(5,5,7,0.45),transparent)]"
          />
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#09090d]/90 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#ff6a1a]"
            />
            {resolvedCode}
          </span>
          <span className="absolute right-3 top-3 rounded-full border border-white/15 bg-[#09090d]/90 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#ff853d]">
            {tagLabel}
          </span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
          <h3 className="truncate font-display text-[22px] font-black uppercase leading-tight tracking-[-0.01em] text-[var(--color-text)] transition-colors group-hover:text-[var(--color-accent)]">
            {event.name}
          </h3>

          <dl className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-[var(--color-border)] pt-3 font-mono text-[11px]">
            <div>
              <dt className="text-[10px] uppercase tracking-wider text-[var(--color-muted)]">
                Date
              </dt>
              <dd className="truncate text-[var(--color-text)]">
                {fieldOrTba(event.dateTime)}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-wider text-[var(--color-muted)]">
                Venue
              </dt>
              <dd className="truncate text-[var(--color-text)]">
                {fieldOrTba(event.venue)}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-wider text-[var(--color-muted)]">
                Prize
              </dt>
              <dd className="truncate text-[var(--color-text)]">
                {fieldOrTba(event.prize)}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-wider text-[var(--color-muted)]">
                Fee
              </dt>
              <dd className="truncate text-[var(--color-text)]">
                {fieldOrTba(event.fee)}
              </dd>
            </div>
          </dl>

          <span className="border-t border-[var(--color-border)] pt-3 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent)]">
            {linkLabel}{" "}
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none"
            >
              →
            </span>
          </span>
        </div>
      </SpotlightCard>
    </Link>
  );
}
