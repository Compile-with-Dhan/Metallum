import type { MetadataRoute } from "next";
import { getSiteMode } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    "http://localhost:3000";

  const isComingSoon = getSiteMode() === "coming-soon";

  return {
    rules: {
      userAgent: "*",
      allow: isComingSoon ? ["/", "/privacy"] : "/",
      disallow: isComingSoon
        ? [
            "/admin-login",
            "/lab",
            "/profile",
            "/auth",
            "/about",
            "/events",
            "/sponsors",
            "/team",
            "/accommodation",
          ]
        : ["/admin-login", "/lab", "/profile", "/auth"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
