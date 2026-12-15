import { Suspense } from "react";
import type { Metadata } from "next";
import {
  EventsCatalogClient,
  EventsCatalogView,
} from "@/components/events/EventsCatalogClient";
import { eventsContent } from "@/content/events";
import { siteContent } from "@/content/site";
import { getPublicEvents } from "@/lib/events";

export const revalidate = 60;

export const metadata: Metadata = {
  title: eventsContent.heading,
  description: eventsContent.intro,
};

export default async function EventsPage() {
  const items = await getPublicEvents();
  const categories = eventsContent.categories;

  const categoryNotes: Record<string, string> = {
    "Main Events": siteContent.home.mainEventsNote,
    "Pre-Events": siteContent.home.preEventsNote,
  };

  const catalogProps = {
    items,
    categories,
    categoryNotes,
    heading: eventsContent.heading,
    intro: eventsContent.intro,
    filterLabel: eventsContent.filterLabel,
    allCategoriesLabel: eventsContent.allCategoriesLabel,
    cardLinkLabel: eventsContent.cardLinkLabel,
    noCategoryMatches: eventsContent.noCategoryMatches,
    emptyMessage: eventsContent.emptyMessage,
  };

  return (
    <Suspense fallback={<EventsCatalogView {...catalogProps} />}>
      <EventsCatalogClient {...catalogProps} />
    </Suspense>
  );
}
