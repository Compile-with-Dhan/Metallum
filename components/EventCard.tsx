import Image from "next/image";
import Link from "next/link";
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
  const questTag =
    event.category === "Main Events" ? "MAIN QUEST" : "SIDE QUEST";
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
      className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
    >
      <div className="hud-card-clip forge-surface-elevated flex h-full flex-col bg-[var(--color-border)] p-[1px] transition-colors duration-200 group-hover:bg-[var(--color-accent)] group-focus-visible:bg-[var(--color-accent)]">
        <div className="hud-card-clip flex h-full flex-col bg-[var(--color-surface)] shadow-[inset_0_1px_0_var(--color-specular)]">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border)] bg-[var(--color-bg)]/40 px-3.5 py-2.5">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-[var(--color-text)]">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 bg-[var(--color-accent)]"
            />
            {resolvedCode}
          </span>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-accent)]">
            {questTag}
          </span>
        </div>

        <div className="relative aspect-[4/5] w-full overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-bg)]">
          {hasPoster ? (
            <Image
              src={event.image}
              alt={event.imageAlt || `${event.name} poster`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              unoptimized={isExternalOrSvg}
              className={
                isContain
                  ? "bg-[#0B0D10] object-contain p-2 transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transform-none"
                  : "object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transform-none"
              }
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-[var(--color-surface)] px-4 text-center">
              <p className="font-display text-[24px] font-bold uppercase leading-none text-[var(--color-text)]">
                {event.name}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col justify-between gap-3 p-4">
          <h3 className="truncate font-display text-[20px] font-bold uppercase leading-tight tracking-wide text-[var(--color-text)]">
            {event.name}
          </h3>

          <dl className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-[var(--color-border)] pt-2.5 font-mono text-[11px]">
            <div>
              <dt className="text-[10px] uppercase tracking-wider text-[var(--color-muted)]">Date</dt>
              <dd className="truncate text-[var(--color-text)]">
                {fieldOrTba(event.dateTime)}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-wider text-[var(--color-muted)]">Venue</dt>
              <dd className="truncate text-[var(--color-text)]">
                {fieldOrTba(event.venue)}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-wider text-[var(--color-muted)]">Prize</dt>
              <dd className="truncate text-[var(--color-text)]">
                {fieldOrTba(event.prize)}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-wider text-[var(--color-muted)]">Fee</dt>
              <dd className="truncate text-[var(--color-text)]">
                {fieldOrTba(event.fee)}
              </dd>
            </div>
          </dl>

          <span className="border-t border-[var(--color-border)] pt-2.5 font-mono text-[12px] font-semibold text-[var(--color-accent)]">
            {linkLabel}{" "}
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none"
            >
              →
            </span>
          </span>
        </div>
      </div>
      </div>
    </Link>
  );
}
