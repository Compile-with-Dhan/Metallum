import type { Metadata } from "next";
import { HomeShowcase } from "@/components/home/HomeShowcase";
import { siteContent } from "@/content/site";
import { getPublicEvents } from "@/lib/events";
import { getAllLiveSiteSections } from "@/lib/site-content";
import { getSupabaseConfig } from "@/lib/supabase/config";

export const revalidate = 60;

const pageDescription = `${siteContent.edition} — ${siteContent.shortIntro}`;

export const metadata: Metadata = {
  title: siteContent.edition,
  description: pageDescription,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "/",
    title: siteContent.edition,
    description: pageDescription,
    siteName: siteContent.edition,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: siteContent.edition,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteContent.edition,
    description: pageDescription,
    images: ["/opengraph-image"],
  },
};

export default async function HomePage() {
  const supabaseConfigured = getSupabaseConfig() !== null;
  const [events, liveSections] = await Promise.all([
    getPublicEvents(),
    getAllLiveSiteSections(),
  ]);

  return (
    <HomeShowcase
      supabaseConfigured={supabaseConfigured}
      events={events}
      sponsors={liveSections.sponsors}
      team={liveSections.team}
    />
  );
}
