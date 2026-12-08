import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { eventsContent } from "@/content/events";
import { requireAdminSession } from "@/lib/admin-session";
import type {
  AdminAccommodationRow,
  AdminAuditLogRow,
  AdminDashboardData,
  AdminEnvHealthItem,
  AdminEventCount,
  AdminRegistrationRow,
} from "@/lib/admin-types";
import { getSupabaseConfig } from "@/lib/supabase/config";

function assertServerOnly(): void {
  if (typeof window !== "undefined") {
    throw new Error("Server-only module accessed from client");
  }
}

export function createAdminSupabaseClient(): SupabaseClient | null {
  assertServerOnly();
  const config = getSupabaseConfig();
  const secretKey =
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    "";

  if (!config || !secretKey) {
    return null;
  }

  return createClient(config.url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function getAdminEnvHealth(): AdminEnvHealthItem[] {
  assertServerOnly();
  const sessionSecret = process.env.ADMIN_SESSION_SECRET?.trim() ?? "";
  const secretKey =
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    "";

  return [
    {
      key: "NEXT_PUBLIC_SITE_URL",
      present: Boolean(process.env.NEXT_PUBLIC_SITE_URL?.trim()),
    },
    {
      key: "NEXT_PUBLIC_SUPABASE_URL",
      present: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()),
    },
    {
      key: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      present: Boolean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()),
    },
    {
      key: "SUPABASE_SECRET_KEY",
      present: Boolean(secretKey),
    },
    {
      key: "ADMIN_EMAILS",
      present: Boolean(process.env.ADMIN_EMAILS?.trim()),
    },
    {
      key: "ADMIN_PASSCODE",
      present: Boolean(process.env.ADMIN_PASSCODE?.trim()),
    },
    {
      key: "ADMIN_SESSION_SECRET",
      present: sessionSecret.length >= 16,
      note:
        sessionSecret.length === 0
          ? undefined
          : sessionSecret.length >= 32
            ? "strong-secret"
            : "weak-secret",
    },
  ];
}

async function checkDbConnectivity(): Promise<boolean> {
  const adminClient = createAdminSupabaseClient();
  if (adminClient) {
    try {
      const { error } = await adminClient
        .from("profiles")
        .select("id")
        .limit(1);
      return !error;
    } catch {
      return false;
    }
  }

  const config = getSupabaseConfig();
  if (!config) {
    return false;
  }

  try {
    const anonClient = createClient(config.url, config.publishableKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    const { error } = await anonClient.from("profiles").select("id").limit(1);
    return !error || error.code === "42501";
  } catch {
    return false;
  }
}

function normalizeStatus(raw: unknown): "pending" | "approved" | "rejected" {
  if (raw === "approved" || raw === "rejected") {
    return raw;
  }
  return "pending";
}

export async function writeAdminAuditLog(
  adminEmail: string,
  action: string,
  target: string | null = null
): Promise<void> {
  assertServerOnly();
  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return;
  }

  try {
    await adminClient.from("admin_audit_logs").insert({
      admin_email: adminEmail.trim().toLowerCase(),
      action,
      target,
    });
  } catch {
  }
}

export async function loadAdminDashboardData(): Promise<AdminDashboardData> {
  assertServerOnly();
  const session = await requireAdminSession();

  const health = getAdminEnvHealth();
  const adminClient = createAdminSupabaseClient();

  if (!adminClient) {
    const dbConnected = await checkDbConnectivity();
    return {
      adminEmail: session.email,
      serviceConfigured: false,
      dbConnected,
      metrics: {
        profilesCount: 0,
        registrationsCount: 0,
        accommodationCount: 0,
        pendingAccommodationCount: 0,
      },
      eventCounts: eventsContent.items.map((item) => ({
        slug: item.slug,
        name: item.name,
        count: 0,
      })),
      registrations: [],
      accommodations: [],
      auditLogs: [],
      health,
    };
  }

  const [profilesRes, regRes, accRes, auditRes] = await Promise.all([
    adminClient.from("profiles").select("id", { count: "exact", head: true }),
    adminClient
      .from("event_registrations")
      .select(
        "id, user_id, event_slug, full_name, email, phone, college, team_name, created_at"
      )
      .order("created_at", { ascending: false }),
    adminClient
      .from("accommodation_requests")
      .select(
        "id, user_id, full_name, email, phone, college, check_in, check_out, notes, status, created_at"
      )
      .order("created_at", { ascending: false }),
    adminClient
      .from("admin_audit_logs")
      .select("id, admin_email, action, target, created_at")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const dbConnected =
    !profilesRes.error && !regRes.error && !accRes.error && !auditRes.error;

  const registrationsRaw = (regRes.data ?? []) as Array<{
    id: string;
    user_id: string;
    event_slug: string;
    full_name: string;
    email: string;
    phone: string;
    college: string;
    team_name?: string | null;
    created_at: string;
  }>;

  const registrations: AdminRegistrationRow[] = registrationsRaw.map((row) => ({
    id: String(row.id),
    user_id: String(row.user_id),
    event_slug: String(row.event_slug),
    full_name: row.full_name?.trim() || "TBA",
    email: row.email?.trim() || "TBA",
    phone: String(row.phone),
    college: String(row.college),
    team_name:
      typeof row.team_name === "string" && row.team_name.trim()
        ? row.team_name.trim()
        : null,
    created_at: String(row.created_at),
  }));

  const accommodationsRaw = (accRes.data ?? []) as Array<{
    id: string;
    user_id: string;
    full_name: string;
    email: string;
    phone: string;
    college: string;
    check_in: string;
    check_out: string;
    notes?: string | null;
    status: string;
    created_at: string;
  }>;

  const accommodations: AdminAccommodationRow[] = accommodationsRaw.map(
    (row) => ({
      id: String(row.id),
      user_id: String(row.user_id),
      full_name: row.full_name?.trim() || "TBA",
      email: row.email?.trim() || "TBA",
      phone: String(row.phone),
      college: String(row.college),
      check_in: String(row.check_in),
      check_out: String(row.check_out),
      notes:
        typeof row.notes === "string" && row.notes.trim()
          ? row.notes.trim()
          : null,
      status: normalizeStatus(row.status),
      created_at: String(row.created_at),
    })
  );

  const auditLogs = ((auditRes.data ?? []) as Array<{
    id: number;
    admin_email: string;
    action: string;
    target?: string | null;
    created_at: string;
  }>).map((row) => ({
    id: Number(row.id),
    admin_email: String(row.admin_email),
    action: String(row.action),
    target: typeof row.target === "string" ? row.target : null,
    created_at: String(row.created_at),
  })) satisfies AdminAuditLogRow[];

  const countBySlug = new Map<string, number>();
  for (const reg of registrations) {
    countBySlug.set(
      reg.event_slug,
      (countBySlug.get(reg.event_slug) ?? 0) + 1
    );
  }

  const eventCounts: AdminEventCount[] = eventsContent.items.map((item) => ({
    slug: item.slug,
    name: item.name,
    count: countBySlug.get(item.slug) ?? 0,
  }));

  const pendingAccommodationCount = accommodations.filter(
    (row) => row.status === "pending"
  ).length;

  return {
    adminEmail: session.email,
    serviceConfigured: true,
    dbConnected,
    metrics: {
      profilesCount: profilesRes.count ?? 0,
      registrationsCount: registrations.length,
      accommodationCount: accommodations.length,
      pendingAccommodationCount,
    },
    eventCounts,
    registrations,
    accommodations,
    auditLogs,
    health,
  };
}

export async function updateAccommodationStatusAdmin(
  requestId: string,
  status: "pending" | "approved" | "rejected"
): Promise<{ ok: boolean; error?: string }> {
  assertServerOnly();
  const session = await requireAdminSession();

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const { error } = await adminClient
    .from("accommodation_requests")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", requestId);

  if (error) {
    return { ok: false, error: "Could not update accommodation status." };
  }

  await writeAdminAuditLog(
    session.email,
    "update_accommodation_status",
    `${requestId}:${status}`
  );

  return { ok: true };
}
