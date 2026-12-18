import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { Cinzel, Cormorant_Garamond } from "next/font/google";
import Link from "next/link";
import { adminSignOutLab } from "@/app/actions/admin-auth";
import { LabExperience } from "@/components/lab/LabExperience";
import { adminContent } from "@/content/admin";
import { siteContent } from "@/content/site";
import { requireAdminSession } from "@/lib/admin-session";
import { getPublicEvents } from "@/lib/events";
import { parsePanelParam } from "@/lib/scenes";
import { getAllLiveSiteSections } from "@/lib/site-content";

export const dynamic = "force-dynamic";

const labScript = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["italic"],
  display: "swap",
  variable: "--font-lab-script",
});

const labSerif = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  variable: "--font-lab-serif",
});

export const metadata: Metadata = {
  title: siteContent.labStage.metadataTitle,
  description: siteContent.labStage.metadataDescription,
  robots: { index: false, follow: false },
};

function resolveScene2VideoUrl(): string | null {
  try {
    const filePath = path.join(
      process.cwd(),
      "public",
      "videos",
      "lab-scene-2.mp4"
    );
    return fs.existsSync(filePath) ? "/videos/lab-scene-2.mp4" : null;
  } catch {
    return null;
  }
}

export default async function LabPage({
  searchParams,
}: {
  searchParams: Promise<{ panel?: string | string[] }>;
}) {
  await requireAdminSession({ nextPath: "/lab" });
  const [{ panel }, events, liveSections] = await Promise.all([
    searchParams,
    getPublicEvents(),
    getAllLiveSiteSections(),
  ]);
  const initialPanel = parsePanelParam(panel);
  const scene2VideoUrl = resolveScene2VideoUrl();

  const adminBar = (
    <aside className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-accent)] sm:text-[12px]">
          {siteContent.labStage.bannerLabel}
        </p>
        <p className="hidden text-[13px] text-[var(--color-muted)] sm:block">
          {siteContent.labStage.bannerText}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/admin"
          className="inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1.5 text-[13px] font-semibold text-[var(--color-text)] hover:border-[var(--color-text)]"
        >
          {siteContent.labStage.backToAdminLabel}
        </Link>
        <form action={adminSignOutLab}>
          <button
            type="submit"
            className="min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1.5 text-[13px] font-semibold text-[var(--color-text)] hover:border-[var(--color-text)]"
          >
            {adminContent.adminSignOut}
          </button>
        </form>
      </div>
    </aside>
  );

  return (
    <div className={`${labScript.variable} ${labSerif.variable}`}>
      <LabExperience
        initialPanel={initialPanel}
        events={events}
        siteSections={{
          accommodation: liveSections.accommodation,
          sponsors: liveSections.sponsors,
          team: liveSections.team,
        }}
        scene2VideoUrl={scene2VideoUrl}
        adminBar={adminBar}
      />
    </div>
  );
}
