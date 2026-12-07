import type { MetadataRoute } from "next";
import { eventsContent } from "@/content/events";
import { getSiteMode } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    "http://localhost:3000";

  const isComingSoon = getSiteMode() === "coming-soon";

  if (isComingSoon) {
    return [
      { url: `${siteUrl}/` },
      { url: `${siteUrl}/privacy` },
    ];
  }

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
