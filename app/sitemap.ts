import type { MetadataRoute } from "next";
import { eventsContent } from "@/content/events";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    "http://localhost:3000";

  const staticRoutes = [
    "/",
    "/about",
    "/events",
    "/merch",
    "/sponsors",
    "/team",
    "/accommodation",
    "/privacy",
  ].map((path) => ({
    url: `${siteUrl}${path}`,
  }));

  const eventRoutes = eventsContent.items.map((event) => ({
    url: `${siteUrl}/events/${event.slug}`,
  }));

  return [...staticRoutes, ...eventRoutes];
}
