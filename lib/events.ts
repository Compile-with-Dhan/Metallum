import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import {
  eventsContent,
  getEventBySlug as getStaticEventBySlug,
  type EventItem,
} from "@/content/events";
import {
  requireAdminSession,
  type ResolvedAdminSession,
} from "@/lib/admin-session";
import type {
  AdminEventsLoadResult,
  AdminManagedEventRow,
} from "@/lib/admin-types";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createTimeoutFetch } from "@/lib/supabase/fetch-with-timeout";

interface DbEventRow {
  slug: string;
  quest_code: string;
  title: string;
  category: string;
  tagline: string;
  description: string;
  event_date: string;
  venue: string;
  prize: string;
  fee: string;
  team_size: string;
  poster_url: string | null;
  rules: unknown;
  is_active: boolean;
  sort_order: number;
}

const SCHEMA_FALLBACK_CODES = new Set(["PGRST205", "42P01", "42501"]);
let loggedMissingEventsOnce = false;

function createPublicEventsClient() {
  const config = getSupabaseConfig();
  if (!config) {
    return null;
  }

  return createClient(config.url, config.publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: createTimeoutFetch(3500),
    },
  });
}

function logEventsFallbackOnce(code: string | null | undefined, message: string) {
  if (code && SCHEMA_FALLBACK_CODES.has(code)) {
    if (loggedMissingEventsOnce) {
      return;
    }
    loggedMissingEventsOnce = true;
    console.warn(
      "[events] public.events missing or not exposed; falling back to content/events.ts. Run supabase/schema.sql in Supabase SQL Editor and reload PostgREST schema cache",
      { code, message }
    );
    return;
  }

  console.error("[events] public events query failed; using static fallback", {
    code: code ?? null,
    message,
  });
}

function parseRulesList(raw: unknown): string[] {
  if (!Array.isArray(raw)) {
    return ["TBA"];
  }
  const normalized = raw
    .map((entry) => (typeof entry === "string" ? entry.trim() : ""))
    .filter(Boolean);
  return normalized.length > 0 ? normalized : ["TBA"];
}

function mapDbEventToEventItem(row: DbEventRow): EventItem {
  const staticMatch = getStaticEventBySlug(row.slug);
  const resolvedImage =
    typeof row.poster_url === "string" ? row.poster_url.trim() : "";

  return {
    name: row.title,
    slug: row.slug,
    questCode: row.quest_code,
    category: row.category === "pre" ? "Pre-Events" : "Main Events",
    summary: row.tagline || "TBA",
    description: row.description || "TBA",
    image: resolvedImage,
    imageAlt: staticMatch?.imageAlt ?? `${row.title} artwork`,
    imageFit: staticMatch?.imageFit,
    rules: parseRulesList(row.rules),
    stages: staticMatch?.stages,
    judgingCriteria: staticMatch?.judgingCriteria,
    abstractUrl: staticMatch?.abstractUrl,
    faqs: staticMatch?.faqs,
    contacts: staticMatch?.contacts,
    dateTime: row.event_date || "TBA",
    venue: row.venue || "TBA",
    teamSize: row.team_size || "TBA",
    fee: row.fee || "TBA",
    prize: row.prize || "TBA",
    eligibility: staticMatch?.eligibility ?? "TBA",
    coordinator: staticMatch?.coordinator ?? "TBA",
    registrationOpen: Boolean(row.is_active),
  };
}

function mapStaticEventsToAdminFallback(
  countBySlug: Map<string, number>
): AdminManagedEventRow[] {
  const staticItems: EventItem[] = eventsContent.items;
  return staticItems.map((item, idx) => ({
    slug: item.slug,
    quest_code:
      item.questCode ?? `Q-${String(idx + 1).padStart(2, "0")}`,
    title: item.name,
    category: item.category === "Pre-Events" ? "pre" : "main",
    tagline: item.summary,
    description: item.description,
    event_date: item.dateTime,
    venue: item.venue,
    prize: item.prize,
    fee: item.fee,
    team_size: item.teamSize,
    poster_url: item.image || null,
    rules: item.rules,
    is_active: true,
    sort_order: (idx + 1) * 10,
    registrationCount: countBySlug.get(item.slug) ?? 0,
  }));
}

class EventsQueryError extends Error {
  code: string | null;

  constructor(code: string | null, message: string) {
    super(message);
    this.code = code;
  }
}

const fetchLivePublicEventsCached = unstable_cache(
  async (): Promise<EventItem[]> => {
    const supabase = createPublicEventsClient();
    if (!supabase) {
      throw new EventsQueryError(null, "Supabase config missing");
    }

    const { data, error } = await supabase
      .from("events")
      .select(
        "slug, quest_code, title, category, tagline, description, event_date, venue, prize, fee, team_size, poster_url, rules, is_active, sort_order"
      )
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("quest_code", { ascending: true });

    if (error) {
      throw new EventsQueryError(error.code ?? null, error.message);
    }

    if (!data || data.length === 0) {
      return [];
    }

    return (data as DbEventRow[]).map(mapDbEventToEventItem);
  },
  ["public-events-v1"],
  {
    tags: ["events"],
    revalidate: 60,
  }
);

export const getPublicEvents = cache(async (): Promise<EventItem[]> => {
  if (!getSupabaseConfig()) {
    return eventsContent.items;
  }

  try {
    const items = await fetchLivePublicEventsCached();
    if (items.length === 0) {
      logEventsFallbackOnce(null, "No active events found in public.events");
      return eventsContent.items;
    }
    return items;
  } catch (err) {
    const code = err instanceof EventsQueryError ? err.code : null;
    const message = err instanceof Error ? err.message : "unknown";
    logEventsFallbackOnce(code, message);
    return eventsContent.items;
  }
});

export const getPublicEventBySlug = cache(
  async (slug: string): Promise<EventItem | null> => {
    const normalizedSlug = slug.trim().toLowerCase();
    if (!normalizedSlug) {
      return null;
    }

    const events = await getPublicEvents();
    return events.find((event) => event.slug === normalizedSlug) ?? null;
  }
);

export async function getAllEventsForAdmin(
  existingSession?: ResolvedAdminSession
): Promise<AdminEventsLoadResult> {
  if (!existingSession) {
    await requireAdminSession();
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return {
      tableReady: false,
      tableCode: "SECRET_MISSING",
      events: mapStaticEventsToAdminFallback(new Map()),
    };
  }

  try {
    const [eventsRes, regRes] = await Promise.all([
      adminClient
        .from("events")
        .select(
          "slug, quest_code, title, category, tagline, description, event_date, venue, prize, fee, team_size, poster_url, rules, is_active, sort_order"
        )
        .order("sort_order", { ascending: true })
        .order("quest_code", { ascending: true }),
      adminClient.from("event_registrations").select("event_slug"),
    ]);

    const countBySlug = new Map<string, number>();
    if (!regRes.error && Array.isArray(regRes.data)) {
      for (const row of regRes.data as Array<{ event_slug: string }>) {
        const slug = String(row.event_slug);
        countBySlug.set(slug, (countBySlug.get(slug) ?? 0) + 1);
      }
    }

    if (eventsRes.error) {
      console.error("[admin-events] failed to load admin events", {
        code: eventsRes.error.code ?? null,
        message: eventsRes.error.message,
      });
      return {
        tableReady: false,
        tableCode: eventsRes.error.code ?? "DB_ERROR",
        events: mapStaticEventsToAdminFallback(countBySlug),
      };
    }

    return {
      tableReady: true,
      tableCode: null,
      events: ((eventsRes.data ?? []) as DbEventRow[]).map((row) => ({
        slug: String(row.slug),
        quest_code: String(row.quest_code),
        title: String(row.title),
        category: row.category === "pre" ? "pre" : "main",
        tagline: row.tagline || "TBA",
        description: row.description || "TBA",
        event_date: row.event_date || "TBA",
        venue: row.venue || "TBA",
        prize: row.prize || "TBA",
        fee: row.fee || "TBA",
        team_size: row.team_size || "TBA",
        poster_url:
          typeof row.poster_url === "string" && row.poster_url.trim()
            ? row.poster_url.trim()
            : null,
        rules: parseRulesList(row.rules),
        is_active: Boolean(row.is_active),
        sort_order: Number.isFinite(row.sort_order)
          ? Number(row.sort_order)
          : 100,
        registrationCount: countBySlug.get(String(row.slug)) ?? 0,
      })),
    };
  } catch (err) {
    console.error("[admin-events] unexpected load error", {
      message: err instanceof Error ? err.message : "unknown",
    });
    return {
      tableReady: false,
      tableCode: "NETWORK",
      events: mapStaticEventsToAdminFallback(new Map()),
    };
  }
}
