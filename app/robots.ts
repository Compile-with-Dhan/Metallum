import type { MetadataRoute } from "next";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    "http://localhost:3000";

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/admin-login",
        "/lab",
        "/profile",
        "/workspace",
        "/auth",
        "/api/admin/",
        "/api/workspace/",
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
