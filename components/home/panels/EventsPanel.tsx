"use client";

import type { EventItem } from "@/content/events";
import { EventsRing } from "../EventsRing";

export function EventsPanel({ events }: { events?: EventItem[] }) {
  return <EventsRing events={events} />;
}
