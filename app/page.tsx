import type { Metadata } from "next";
import { AuthErrorBanner } from "@/components/AuthErrorBanner";
import {
  HomeExperience,
  type StageUserSummary,
} from "@/components/home/HomeExperience";
import { siteContent } from "@/content/site";
import { getPublicEvents } from "@/lib/events";
import { parsePanelParam } from "@/lib/scenes";
import { getAllLiveSiteSections } from "@/lib/site-content";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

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

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{
    authError?: string;
    auth?: string;
    panel?: string | string[];
  }>;
}) {
  const { authError, auth, panel } = await searchParams;
  const supabaseConfigured = getSupabaseConfig() !== null;
  const [authUser, events, liveSections] = await Promise.all([
    supabaseConfigured ? getAuthenticatedUser() : Promise.resolve(null),
    getPublicEvents(),
    getAllLiveSiteSections(),
  ]);
  const initialPanel = parsePanelParam(panel);

  const userSummary: StageUserSummary = authUser
    ? {
        isSignedIn: true,
        displayLabel: authUser.fullName ?? authUser.email ?? undefined,
      }
    : { isSignedIn: false };

  return (
    <div className="space-y-4">
      {authError === "1" ? (
        <div className="relative z-30 mx-auto w-full max-w-[780px] px-4 pt-[max(1rem,env(safe-area-inset-top))]">
          <AuthErrorBanner
            message={siteContent.auth.callbackError}
            retryLabel={siteContent.auth.retryLabel}
            hint={siteContent.auth.inAppBrowserHint}
            isConfigured={supabaseConfigured}
          />
        </div>
      ) : auth === "required" && !authUser ? (
        <div className="relative z-30 mx-auto w-full max-w-[780px] px-4 pt-[max(1rem,env(safe-area-inset-top))]">
          <AuthErrorBanner
            message={siteContent.auth.signInRequired}
            retryLabel={siteContent.labels.signIn}
            hint={siteContent.auth.inAppBrowserHint}
            isConfigured={supabaseConfigured}
          />
        </div>
      ) : null}

      <HomeExperience
        initialPanel={initialPanel}
        supabaseConfigured={supabaseConfigured}
        user={userSummary}
        events={events}
        siteSections={{
          accommodation: liveSections.accommodation,
          sponsors: liveSections.sponsors,
          team: liveSections.team,
        }}
      />
    </div>
  );
}
