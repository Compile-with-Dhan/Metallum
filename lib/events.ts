import { createClient } from "@supabase/supabase-js";
import {
  eventsContent,
  getEventBySlug as getStaticEventBySlug,
  type EventItem,
} from "@/content/events";
import { requireAdminSession } from "@/lib/admin-session";
import type { AdminManagedEventRow } from "@/lib/admin-types";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getSupabaseConfig } from "@/lib/supabase/config";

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

export async function getPublicEvents(): Promise<EventItem[]> {
  const supabase = createPublicEventsClient();
  if (!supabase) {
    return eventsContent.items;
  }

  try {
    const { data, error } = await supabase
      .from("events")
      .select(
        "slug, quest_code, title, category, tagline, description, event_date, venue, prize, fee, team_size, poster_url, rules, is_active, sort_order"
      )
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("quest_code", { ascending: true });

    if (error || !data || data.length === 0) {
      if (error) {
        console.error("[events] failed to load public events", {
          code: error.code ?? null,
          message: error.message,
        });
      }
      return eventsContent.items;
    }

    return (data as DbEventRow[]).map(mapDbEventToEventItem);
  } catch (err) {
    console.error("[events] unexpected public events error", {
      message: err instanceof Error ? err.message : "unknown",
    });
    return eventsContent.items;
  }
}

export async function getPublicEventBySlug(
  slug: string
): Promise<EventItem | null> {
  const normalizedSlug = slug.trim().toLowerCase();
  if (!normalizedSlug) {
    return null;
  }

  const supabase = createPublicEventsClient();
  if (!supabase) {
    return getStaticEventBySlug(normalizedSlug) ?? null;
  }

  try {
    const { data, error } = await supabase
      .from("events")
      .select(
        "slug, quest_code, title, category, tagline, description, event_date, venue, prize, fee, team_size, poster_url, rules, is_active, sort_order"
      )
      .eq("slug", normalizedSlug)
      .eq("is_active", true)
      .maybeSingle();

    if (error) {
      console.error("[events] failed to load event by slug", {
        slug: normalizedSlug,
        code: error.code ?? null,
        message: error.message,
      });
      return getStaticEventBySlug(normalizedSlug) ?? null;
    }

    if (!data) {
      return null;
    }

    return mapDbEventToEventItem(data as DbEventRow);
  } catch (err) {
    console.error("[events] unexpected slug lookup error", {
      slug: normalizedSlug,
      message: err instanceof Error ? err.message : "unknown",
    });
    return getStaticEventBySlug(normalizedSlug) ?? null;
  }
}

export async function getAllEventsForAdmin(): Promise<AdminManagedEventRow[]> {
  await requireAdminSession();

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return [];
  }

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

  if (eventsRes.error) {
    console.error("[admin-events] failed to load admin events", {
      code: eventsRes.error.code ?? null,
      message: eventsRes.error.message,
    });
    return [];
  }

  const countBySlug = new Map<string, number>();
  for (const row of (regRes.data ?? []) as Array<{ event_slug: string }>) {
    const slug = String(row.event_slug);
    countBySlug.set(slug, (countBySlug.get(slug) ?? 0) + 1);
  }

  return ((eventsRes.data ?? []) as DbEventRow[]).map((row) => ({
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
    sort_order: Number.isFinite(row.sort_order) ? Number(row.sort_order) : 100,
    registrationCount: countBySlug.get(String(row.slug)) ?? 0,
  }));
}
