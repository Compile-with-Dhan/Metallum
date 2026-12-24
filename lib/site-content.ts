import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { merchContent } from "@/content/merch";
import { siteContent } from "@/content/site";
import { sponsorsContent } from "@/content/sponsors";
import { teamContent } from "@/content/team";
import {
  requireAdminSession,
  type ResolvedAdminSession,
} from "@/lib/admin-session";
import type {
  LiveAccommodationConfig,
  LiveMerchConfig,
  LiveSiteSectionsResult,
  LiveSponsorsConfig,
  LiveTeamConfig,
  SiteSectionKey,
} from "@/lib/admin-types";
import { createAdminSupabaseClient } from "@/lib/supabase/admin-client";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createTimeoutFetch } from "@/lib/supabase/fetch-with-timeout";

const FALLBACK_CODES = new Set(["PGRST205", "42P01", "42501"]);
let loggedMissingSiteSectionsOnce = false;

function getDefaultSiteSections(): Omit<
  LiveSiteSectionsResult,
  "tableReady" | "tableCode"
> {
  return {
    merch: {
      heading: merchContent.heading,
      intro: merchContent.intro,
      priceLabel: merchContent.priceLabel,
      statusLabel: merchContent.statusLabel,
      noteHeading: merchContent.noteHeading,
      noteText: merchContent.noteText,
      items: merchContent.items,
    },
    accommodation: {
      heading: siteContent.accommodation.heading,
      intro: siteContent.accommodation.intro,
      details: siteContent.accommodation.details,
      formPlaceholderHeading: siteContent.accommodation.formPlaceholderHeading,
      formPlaceholderText: siteContent.accommodation.formPlaceholderText,
      signInPrompt: siteContent.accommodation.signInPrompt,
    },
    sponsors: {
      heading: sponsorsContent.heading,
      intro: sponsorsContent.intro,
      emptyMessage: sponsorsContent.emptyMessage,
      pastSponsorsHeading: sponsorsContent.pastSponsorsHeading,
      pastSponsorsIntro: sponsorsContent.pastSponsorsIntro,
      pastSponsorsImage: sponsorsContent.pastSponsorsImage,
      pastSponsorsImageAlt: sponsorsContent.pastSponsorsImageAlt,
      contactHeading: sponsorsContent.contactHeading,
      contactEmailLabel: sponsorsContent.contactEmailLabel,
      contactEmail: sponsorsContent.contactEmail,
      brochureLabel: sponsorsContent.brochureLabel,
      brochureLink: sponsorsContent.brochureLink,
      brochureViewLabel: sponsorsContent.brochureViewLabel,
      brochureDownloadLabel: sponsorsContent.brochureDownloadLabel,
      brochureTba: sponsorsContent.brochureTba,
      items: sponsorsContent.items,
    },
    team: {
      heading: teamContent.heading,
      intro: teamContent.intro,
      linkedinLabel: teamContent.linkedinLabel,
      members: teamContent.members,
    },
  };
}

function mergeMerch(raw: unknown): LiveMerchConfig {
  const base = getDefaultSiteSections().merch;
  if (!raw || typeof raw !== "object") {
    return base;
  }
  const obj = raw as Record<string, unknown>;
  const items = Array.isArray(obj.items) && obj.items.length > 0
    ? (obj.items as LiveMerchConfig["items"])
    : base.items;
  return {
    ...base,
    intro:
      typeof obj.intro === "string" && obj.intro.trim()
        ? obj.intro
        : base.intro,
    noteHeading:
      typeof obj.noteHeading === "string" && obj.noteHeading.trim()
        ? obj.noteHeading
        : base.noteHeading,
    noteText:
      typeof obj.noteText === "string" && obj.noteText.trim()
        ? obj.noteText
        : base.noteText,
    items,
  };
}

function mergeAccommodation(raw: unknown): LiveAccommodationConfig {
  const base = getDefaultSiteSections().accommodation;
  if (!raw || typeof raw !== "object") {
    return base;
  }
  const obj = raw as Record<string, unknown>;
  const details = Array.isArray(obj.details) && obj.details.length > 0
    ? (obj.details as LiveAccommodationConfig["details"])
    : base.details;
  return {
    ...base,
    heading:
      typeof obj.heading === "string" && obj.heading.trim()
        ? obj.heading
        : base.heading,
    intro:
      typeof obj.intro === "string" && obj.intro.trim()
        ? obj.intro
        : base.intro,
    formPlaceholderHeading:
      typeof obj.formPlaceholderHeading === "string" &&
      obj.formPlaceholderHeading.trim()
        ? obj.formPlaceholderHeading
        : base.formPlaceholderHeading,
    formPlaceholderText:
      typeof obj.formPlaceholderText === "string" &&
      obj.formPlaceholderText.trim()
        ? obj.formPlaceholderText
        : base.formPlaceholderText,
    signInPrompt:
      typeof obj.signInPrompt === "string" && obj.signInPrompt.trim()
        ? obj.signInPrompt
        : base.signInPrompt,
    details,
  };
}

function mergeSponsors(raw: unknown): LiveSponsorsConfig {
  const base = getDefaultSiteSections().sponsors;
  if (!raw || typeof raw !== "object") {
    return base;
  }
  const obj = raw as Record<string, unknown>;
  return {
    ...base,
    intro:
      typeof obj.intro === "string" && obj.intro.trim()
        ? obj.intro
        : base.intro,
    emptyMessage:
      typeof obj.emptyMessage === "string" && obj.emptyMessage.trim()
        ? obj.emptyMessage
        : base.emptyMessage,
    pastSponsorsHeading:
      typeof obj.pastSponsorsHeading === "string" &&
      obj.pastSponsorsHeading.trim()
        ? obj.pastSponsorsHeading
        : base.pastSponsorsHeading,
    pastSponsorsIntro:
      typeof obj.pastSponsorsIntro === "string" && obj.pastSponsorsIntro.trim()
        ? obj.pastSponsorsIntro
        : base.pastSponsorsIntro,
    pastSponsorsImage:
      typeof obj.pastSponsorsImage === "string" && obj.pastSponsorsImage.trim()
        ? obj.pastSponsorsImage
        : base.pastSponsorsImage,
    pastSponsorsImageAlt:
      typeof obj.pastSponsorsImageAlt === "string" &&
      obj.pastSponsorsImageAlt.trim()
        ? obj.pastSponsorsImageAlt
        : base.pastSponsorsImageAlt,
    contactEmail:
      typeof obj.contactEmail === "string" && obj.contactEmail.trim()
        ? obj.contactEmail
        : base.contactEmail,
    brochureLink:
      typeof obj.brochureLink === "string" && obj.brochureLink.trim()
        ? obj.brochureLink
        : base.brochureLink,
    brochureTba:
      typeof obj.brochureTba === "string" && obj.brochureTba.trim()
        ? obj.brochureTba
        : base.brochureTba,
    items: Array.isArray(obj.items)
      ? (obj.items as LiveSponsorsConfig["items"])
      : base.items,
  };
}

function mergeTeam(raw: unknown): LiveTeamConfig {
  const base = getDefaultSiteSections().team;
  if (!raw || typeof raw !== "object") {
    return base;
  }
  const obj = raw as Record<string, unknown>;
  return {
    ...base,
    intro:
      typeof obj.intro === "string" && obj.intro.trim()
        ? obj.intro
        : base.intro,
    members: Array.isArray(obj.members)
      ? (obj.members as LiveTeamConfig["members"])
      : base.members,
  };
}

function mergeRows(
  rows: Array<{ key: string; payload: unknown }>
): Omit<LiveSiteSectionsResult, "tableReady" | "tableCode"> {
  const map = new Map<SiteSectionKey, unknown>();
  for (const row of rows) {
    if (
      row.key === "merch" ||
      row.key === "accommodation" ||
      row.key === "sponsors" ||
      row.key === "team"
    ) {
      map.set(row.key, row.payload);
    }
  }
  return {
    merch: mergeMerch(map.get("merch")),
    accommodation: mergeAccommodation(map.get("accommodation")),
    sponsors: mergeSponsors(map.get("sponsors")),
    team: mergeTeam(map.get("team")),
  };
}

function logSectionsFallbackOnce(code: string | null, message: string) {
  if (code && FALLBACK_CODES.has(code)) {
    if (loggedMissingSiteSectionsOnce) return;
    loggedMissingSiteSectionsOnce = true;
    console.warn(
      "[site-sections] public.site_sections unavailable; using static defaults. Run supabase/schema.sql in Supabase SQL Editor",
      { code, message }
    );
    return;
  }
  console.error("[site-sections] load failed; using static defaults", {
    code,
    message,
  });
}

class SiteSectionsQueryError extends Error {
  code: string | null;

  constructor(code: string | null, message: string) {
    super(message);
    this.code = code;
  }
}

const fetchLiveSiteSectionsCached = unstable_cache(
  async (): Promise<
    Omit<LiveSiteSectionsResult, "tableReady" | "tableCode">
  > => {
    const config = getSupabaseConfig();
    if (!config) {
      throw new SiteSectionsQueryError(null, "Supabase config missing");
    }

    const supabase = createClient(config.url, config.publishableKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: {
        fetch: createTimeoutFetch(3500),
      },
    });

    const { data, error } = await supabase
      .from("site_sections")
      .select("key, payload")
      .in("key", ["merch", "accommodation", "sponsors", "team"]);

    if (error || !data) {
      throw new SiteSectionsQueryError(
        error?.code ?? null,
        error?.message ?? "No site sections returned"
      );
    }

    return mergeRows(data as Array<{ key: string; payload: unknown }>);
  },
  ["public-site-sections-v1"],
  {
    tags: ["site-sections"],
    revalidate: 60,
  }
);

export const getAllLiveSiteSections = cache(
  async (): Promise<
    Omit<LiveSiteSectionsResult, "tableReady" | "tableCode">
  > => {
    if (!getSupabaseConfig()) {
      return getDefaultSiteSections();
    }

    try {
      return await fetchLiveSiteSectionsCached();
    } catch (err) {
      const code = err instanceof SiteSectionsQueryError ? err.code : null;
      const message = err instanceof Error ? err.message : "unknown";
      logSectionsFallbackOnce(code, message);
      return getDefaultSiteSections();
    }
  }
);

export async function getMerchConfig(): Promise<LiveMerchConfig> {
  return (await getAllLiveSiteSections()).merch;
}

export async function getAccommodationConfig(): Promise<LiveAccommodationConfig> {
  return (await getAllLiveSiteSections()).accommodation;
}

export async function getSponsorsConfig(): Promise<LiveSponsorsConfig> {
  return (await getAllLiveSiteSections()).sponsors;
}

export async function getTeamConfig(): Promise<LiveTeamConfig> {
  return (await getAllLiveSiteSections()).team;
}

export async function getSiteSectionsForAdmin(
  existingSession?: ResolvedAdminSession
): Promise<LiveSiteSectionsResult> {
  if (!existingSession) {
    await requireAdminSession();
  }

  const defaults = getDefaultSiteSections();
  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return {
      tableReady: false,
      tableCode: "SECRET_MISSING",
      ...defaults,
    };
  }

  try {
    const { data, error } = await adminClient
      .from("site_sections")
      .select("key, payload")
      .in("key", ["merch", "accommodation", "sponsors", "team"]);

    if (error) {
      return {
        tableReady: false,
        tableCode: error.code ?? "DB_ERROR",
        ...defaults,
      };
    }

    return {
      tableReady: true,
      tableCode: null,
      ...mergeRows((data ?? []) as Array<{ key: string; payload: unknown }>),
    };
  } catch {
    return {
      tableReady: false,
      tableCode: "NETWORK",
      ...defaults,
    };
  }
}
