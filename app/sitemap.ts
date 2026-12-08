import type { MetadataRoute } from "next";
import { getPublicEvents } from "@/lib/events";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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

  const activeEvents = await getPublicEvents();
  const eventRoutes = activeEvents.map((event) => ({
    url: `${siteUrl}/events/${event.slug}`,
  }));

  return [...staticRoutes, ...eventRoutes];
}
