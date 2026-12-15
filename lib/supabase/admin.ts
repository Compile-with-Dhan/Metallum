import type { SupabaseClient } from "@supabase/supabase-js";
import { eventsContent } from "@/content/events";
import { getAllowedAdminEmails } from "@/lib/admin-auth";
import {
  requireAdminSession,
  type ResolvedAdminSession,
} from "@/lib/admin-session";
import type {
  AdminAccessLoadResult,
  AdminAccessRecord,
  AdminAccommodationRow,
  AdminAuditLogRow,
  AdminDashboardData,
  AdminEnvHealthItem,
  AdminEventCount,
  AdminRegistrationRow,
  ProfileDirectoryEntry,
  TeamRole,
  WorkDepartmentRow,
  WorkDepartmentsLoadResult,
} from "@/lib/admin-types";
import {
  assertServerOnly,
  createAdminSupabaseClient,
  getSupabaseProjectHost,
} from "@/lib/supabase/admin-client";
import { getSupabaseConfig } from "@/lib/supabase/config";

export { createAdminSupabaseClient };

interface ConnectivityResult {
  connected: boolean;
  latencyMs: number | null;
  diagnostic: string | null;
}

interface EventsTableHealthResult {
  ready: boolean;
  rowCount: number | null;
  diagnostic: string | null;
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
    {
      key: "GMAIL_RELAY_URL",
      present: (() => {
        const rawUrl = process.env.GMAIL_RELAY_URL?.trim() ?? "";
        if (!rawUrl) {
          return false;
        }
        try {
          return new URL(rawUrl).protocol === "https:";
        } catch {
          return false;
        }
      })(),
    },
    {
      key: "GMAIL_RELAY_SECRET",
      present: (process.env.GMAIL_RELAY_SECRET?.trim() ?? "").length >= 16,
      note: (() => {
        const secret = process.env.GMAIL_RELAY_SECRET?.trim() ?? "";
        if (secret.length === 0) {
          return undefined;
        }
        return secret.length >= 32 ? "strong-secret" : "weak-secret";
      })(),
    },
  ];
}

function formatSupabaseDiagnostic(
  code: string | undefined,
  status: number | undefined
): string {
  if (code === "42501") {
    return "42501 — missing table/schema GRANT (re-run supabase/schema.sql)";
  }
  if (code === "PGRST205" || code === "42P01") {
    return "PGRST205 — table missing / schema not applied";
  }
  if (status === 401 || status === 403 || code === "PGRST301") {
    return `${status ?? 401} — invalid secret key or Data API denied`;
  }
  if (code) {
    return `${code} — check Vercel Runtime Logs`;
  }
  if (typeof status === "number" && status >= 400) {
    return `HTTP ${status} — check Vercel Runtime Logs`;
  }
  return "DB_ERROR — check Vercel Runtime Logs";
}

async function checkAdminConnectivity(
  adminClient: SupabaseClient | null
): Promise<ConnectivityResult> {
  if (!adminClient) {
    const config = getSupabaseConfig();
    if (!config) {
      console.error(
        "[admin-health] supabase connectivity failed: missing NEXT_PUBLIC_SUPABASE_URL or publishable key"
      );
      return {
        connected: false,
        latencyMs: null,
        diagnostic: "CONFIG — missing Supabase URL or secret key",
      };
    }

    console.error(
      "[admin-health] supabase connectivity failed: missing SUPABASE_SECRET_KEY"
    );
    return {
      connected: false,
      latencyMs: null,
      diagnostic: "SECRET_MISSING — set SUPABASE_SECRET_KEY",
    };
  }

  const startedAt = Date.now();
  try {
    const { error, status } = await adminClient
      .from("profiles")
      .select("id", { count: "exact", head: true });

    const latencyMs = Math.max(1, Date.now() - startedAt);

    if (error) {
      console.error("[admin-health] supabase connectivity failed", {
        code: error.code ?? null,
        status: status ?? null,
        message: error.message,
        hint: error.hint ?? null,
      });
      return {
        connected: false,
        latencyMs: null,
        diagnostic: formatSupabaseDiagnostic(error.code, status),
      };
    }

    return {
      connected: true,
      latencyMs,
      diagnostic: null,
    };
  } catch (err) {
    console.error("[admin-health] supabase connectivity network error", {
      message: err instanceof Error ? err.message : "unknown",
    });
    return {
      connected: false,
      latencyMs: null,
      diagnostic: "NETWORK — check NEXT_PUBLIC_SUPABASE_URL",
    };
  }
}

async function checkEventsTableHealth(
  adminClient: SupabaseClient | null
): Promise<EventsTableHealthResult> {
  if (!adminClient) {
    return {
      ready: false,
      rowCount: null,
      diagnostic: "SECRET_MISSING",
    };
  }

  try {
    const { count, error, status } = await adminClient
      .from("events")
      .select("slug", { count: "exact", head: true });

    if (error) {
      console.error("[admin-health] public.events check failed", {
        code: error.code ?? null,
        status: status ?? null,
        message: error.message,
      });
      if (error.code === "PGRST205" || error.code === "42P01") {
        return {
          ready: false,
          rowCount: null,
          diagnostic: "MISSING / NOT EXPOSED (PGRST205)",
        };
      }
      if (error.code === "42501") {
        return {
          ready: false,
          rowCount: null,
          diagnostic: "MISSING / NOT EXPOSED (42501)",
        };
      }
      return {
        ready: false,
        rowCount: null,
        diagnostic: `MISSING / NOT EXPOSED (${error.code ?? status ?? "ERROR"})`,
      };
    }

    return {
      ready: true,
      rowCount: count ?? 0,
      diagnostic: null,
    };
  } catch (err) {
    console.error("[admin-health] public.events check threw", {
      message: err instanceof Error ? err.message : "unknown",
    });
    return {
      ready: false,
      rowCount: null,
      diagnostic: "MISSING / NOT EXPOSED (NETWORK)",
    };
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
    const { error } = await adminClient.from("admin_audit_logs").insert({
      admin_email: adminEmail.trim().toLowerCase(),
      action,
      target,
    });
    if (error) {
      console.error("[admin-audit] insert failed", {
        code: error.code ?? null,
        message: error.message,
      });
    }
  } catch (err) {
    console.error("[admin-audit] unexpected error", {
      message: err instanceof Error ? err.message : "unknown",
    });
  }
}

function normalizeTeamRole(raw: unknown): TeamRole {
  if (
    raw === "senior_admin" ||
    raw === "admin" ||
    raw === "team_head" ||
    raw === "team_member"
  ) {
    return raw;
  }
  return "team_member";
}

function normalizeSlugList(raw: unknown): string[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function summarizeWorkTablesDiagnostic(checks: Array<{ name: string; error: { code?: string | null } | null }>): {
  allReady: boolean;
  diagnostic: string | null;
} {
  const missing = checks
    .filter((c) => Boolean(c.error))
    .map((c) => `${c.name} (${c.error?.code ?? "ERR"})`);

  if (missing.length === 0) {
    return { allReady: true, diagnostic: null };
  }
  return {
    allReady: false,
    diagnostic: missing.join(", "),
  };
}

async function checkWorkProofsBucketHealth(
  adminClient: SupabaseClient
): Promise<{ ready: boolean; diagnostic: string | null }> {
  try {
    const { data, error } = await adminClient.storage.getBucket("work-proofs");
    if (error || !data) {
      return {
        ready: false,
        diagnostic:
          "MISSING — Create private bucket 'work-proofs' in Supabase Storage",
      };
    }
    if (data.public === true) {
      return {
        ready: false,
        diagnostic:
          "UNSAFE (PUBLIC) — Switch bucket 'work-proofs' to Private in Supabase Storage",
      };
    }
    return { ready: true, diagnostic: null };
  } catch {
    return {
      ready: false,
      diagnostic:
        "MISSING — Create private bucket 'work-proofs' in Supabase Storage",
    };
  }
}

export async function getPendingWorkReviewCount(
  existingClient?: SupabaseClient | null
): Promise<number> {
  assertServerOnly();
  const client = existingClient ?? createAdminSupabaseClient();
  if (!client) {
    return 0;
  }
  try {
    const { count, error } = await client
      .from("work_sessions")
      .select("id", { count: "exact", head: true })
      .in("status", ["submitted", "flagged_stale"])
      .eq("review_status", "pending");

    if (error) {
      return 0;
    }
    return count ?? 0;
  } catch {
    return 0;
  }
}

export async function loadAdminDashboardData(
  existingSession?: ResolvedAdminSession
): Promise<AdminDashboardData> {
  assertServerOnly();
  const session = existingSession ?? (await requireAdminSession());

  const supabaseHost = getSupabaseProjectHost();
  const health = getAdminEnvHealth();
  const adminClient = createAdminSupabaseClient();

  if (!adminClient) {
    const connectivity = await checkAdminConnectivity(null);
    return {
      adminEmail: session.email,
      adminRole: session.role,
      isEnvOwner: session.isEnvOwner,
      supabaseHost,
      serviceConfigured: false,
      dbConnected: connectivity.connected,
      dbLatencyMs: connectivity.latencyMs,
      dbDiagnostic: connectivity.diagnostic,
      eventsTableReady: false,
      eventsRowCount: null,
      eventsTableDiagnostic: "SECRET_MISSING",
      siteSectionsTableReady: false,
      siteSectionsTableCode: "SECRET_MISSING",
      workDepartmentsReady: false,
      workDepartmentsCode: "SECRET_MISSING",
      workTablesReady: false,
      workTablesDiagnostic: "SECRET_MISSING",
      workTasksTableReady: false,
      workSessionsTableReady: false,
      workSubmissionsTableReady: false,
      notificationsTableReady: false,
      workProofsBucketReady: false,
      workProofsBucketDiagnostic: "SECRET_MISSING",
      metrics: {
        profilesCount: 0,
        registrationsCount: 0,
        accommodationCount: 0,
        pendingAccommodationCount: 0,
        pendingWorkReviewsCount: 0,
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

  const [
    connectivity,
    eventsHealth,
    siteSectionsRes,
    workDeptHealthRes,
    workTasksHealthRes,
    workSessionsHealthRes,
    workSubmissionsHealthRes,
    notificationsHealthRes,
    workProofsBucketHealth,
    pendingWorkReviewsCount,
    profilesRes,
    regRes,
    accRes,
    auditRes,
    eventsRes,
  ] = await Promise.all([
    checkAdminConnectivity(adminClient),
    checkEventsTableHealth(adminClient),
    adminClient.from("site_sections").select("key", { count: "exact", head: true }),
    adminClient.from("work_departments").select("slug", { count: "exact", head: true }),
    adminClient.from("work_tasks").select("id", { count: "exact", head: true }),
    adminClient.from("work_sessions").select("id", { count: "exact", head: true }),
    adminClient.from("work_submissions").select("id", { count: "exact", head: true }),
    adminClient.from("notifications").select("id", { count: "exact", head: true }),
    checkWorkProofsBucketHealth(adminClient),
    getPendingWorkReviewCount(adminClient),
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
    adminClient
      .from("events")
      .select("slug, title, sort_order, quest_code")
      .order("sort_order", { ascending: true })
      .order("quest_code", { ascending: true }),
  ]);

  const siteSectionsTableReady = !siteSectionsRes.error;
  const siteSectionsTableCode = siteSectionsRes.error
    ? (siteSectionsRes.error.code ?? "DB_ERROR")
    : null;

  const workDepartmentsReady = !workDeptHealthRes.error;
  const workDepartmentsCode = workDeptHealthRes.error
    ? (workDeptHealthRes.error.code ?? "DB_ERROR")
    : null;

  const workSummary = summarizeWorkTablesDiagnostic([
    { name: "work_tasks", error: workTasksHealthRes.error },
    { name: "work_sessions", error: workSessionsHealthRes.error },
    { name: "work_submissions", error: workSubmissionsHealthRes.error },
    { name: "notifications", error: notificationsHealthRes.error },
  ]);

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

  const dbEventRows =
    !eventsRes.error && Array.isArray(eventsRes.data) && eventsRes.data.length > 0
      ? (eventsRes.data as Array<{ slug: string; title: string }>)
      : null;

  const eventCounts: AdminEventCount[] = dbEventRows
    ? dbEventRows.map((row) => ({
        slug: String(row.slug),
        name: String(row.title),
        count: countBySlug.get(String(row.slug)) ?? 0,
      }))
    : eventsContent.items.map((item) => ({
        slug: item.slug,
        name: item.name,
        count: countBySlug.get(item.slug) ?? 0,
      }));

  const pendingAccommodationCount = accommodations.filter(
    (row) => row.status === "pending"
  ).length;

  return {
    adminEmail: session.email,
    adminRole: session.role,
    isEnvOwner: session.isEnvOwner,
    supabaseHost,
    serviceConfigured: true,
    dbConnected: connectivity.connected,
    dbLatencyMs: connectivity.latencyMs,
    dbDiagnostic: connectivity.diagnostic,
    eventsTableReady: eventsHealth.ready,
    eventsRowCount: eventsHealth.rowCount,
    eventsTableDiagnostic: eventsHealth.diagnostic,
    siteSectionsTableReady,
    siteSectionsTableCode,
    workDepartmentsReady,
    workDepartmentsCode,
    workTablesReady: workSummary.allReady,
    workTablesDiagnostic: workSummary.diagnostic,
    workTasksTableReady: !workTasksHealthRes.error,
    workSessionsTableReady: !workSessionsHealthRes.error,
    workSubmissionsTableReady: !workSubmissionsHealthRes.error,
    notificationsTableReady: !notificationsHealthRes.error,
    workProofsBucketReady: workProofsBucketHealth.ready,
    workProofsBucketDiagnostic: workProofsBucketHealth.diagnostic,
    metrics: {
      profilesCount: profilesRes.count ?? 0,
      registrationsCount: registrations.length,
      accommodationCount: accommodations.length,
      pendingAccommodationCount,
      pendingWorkReviewsCount,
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
    console.error("[admin-control] accommodation status update failed", {
      code: error.code ?? null,
      message: error.message,
    });
    return { ok: false, error: "Could not update accommodation status." };
  }

  await writeAdminAuditLog(
    session.email,
    "update_accommodation_status",
    `${requestId}:${status}`
  );

  return { ok: true };
}

export async function deleteEventRegistrationAdmin(
  registrationId: string,
  adminEmail: string
): Promise<{ ok: true; eventSlug?: string } | { ok: false; error: string }> {
  assertServerOnly();
  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const { data: existing } = await adminClient
    .from("event_registrations")
    .select("event_slug, email")
    .eq("id", registrationId)
    .maybeSingle();

  if (!existing) {
    return { ok: false, error: "Registration record not found." };
  }

  const { error } = await adminClient
    .from("event_registrations")
    .delete()
    .eq("id", registrationId);

  if (error) {
    console.error("[admin-control] delete registration failed", {
      code: error.code ?? null,
      message: error.message,
    });
    return { ok: false, error: "Could not delete registration." };
  }

  const eventSlug =
    typeof existing.event_slug === "string" && existing.event_slug.trim()
      ? existing.event_slug.trim()
      : undefined;
  const email =
    typeof existing.email === "string" && existing.email.trim()
      ? existing.email.trim().toLowerCase()
      : "";

  await writeAdminAuditLog(
    adminEmail,
    "delete_registration",
    eventSlug && email ? `${eventSlug}:${email}` : registrationId
  );

  return { ok: true, eventSlug };
}

export async function deleteAccommodationRequestAdmin(
  requestId: string,
  adminEmail: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  assertServerOnly();
  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const { data: existing } = await adminClient
    .from("accommodation_requests")
    .select("email")
    .eq("id", requestId)
    .maybeSingle();

  if (!existing) {
    return { ok: false, error: "Accommodation request not found." };
  }

  const { error } = await adminClient
    .from("accommodation_requests")
    .delete()
    .eq("id", requestId);

  if (error) {
    console.error("[admin-control] delete accommodation failed", {
      code: error.code ?? null,
      message: error.message,
    });
    return { ok: false, error: "Could not delete accommodation request." };
  }

  const email =
    typeof existing.email === "string" && existing.email.trim()
      ? existing.email.trim().toLowerCase()
      : "";

  await writeAdminAuditLog(
    adminEmail,
    "delete_accommodation",
    email ? `${email}:${requestId}` : requestId
  );

  return { ok: true };
}

export async function loadWorkDepartmentsForAdmin(
  existingSession?: ResolvedAdminSession
): Promise<WorkDepartmentsLoadResult> {
  assertServerOnly();
  if (!existingSession) {
    await requireAdminSession();
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return {
      tableReady: false,
      tableCode: "SECRET_MISSING",
      departments: [],
    };
  }

  try {
    const [deptRes, tasksRes] = await Promise.all([
      adminClient
        .from("work_departments")
        .select(
          "slug, name, description, is_active, sort_order, created_at, updated_at"
        )
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true }),
      adminClient.from("work_tasks").select("department_slug"),
    ]);

    if (deptRes.error) {
      console.error("[admin-departments] failed to load work_departments", {
        code: deptRes.error.code ?? null,
        message: deptRes.error.message,
      });
      return {
        tableReady: false,
        tableCode: deptRes.error.code ?? "DB_ERROR",
        departments: [],
      };
    }

    const taskCountByDept = new Map<string, number>();
    if (!tasksRes.error && Array.isArray(tasksRes.data)) {
      for (const row of tasksRes.data as Array<{ department_slug?: string | null }>) {
        if (row.department_slug) {
          taskCountByDept.set(
            row.department_slug,
            (taskCountByDept.get(row.department_slug) ?? 0) + 1
          );
        }
      }
    }

    const departments: WorkDepartmentRow[] = (
      (deptRes.data ?? []) as Array<{
        slug: string;
        name: string;
        description?: string | null;
        is_active: boolean;
        sort_order: number;
        created_at: string;
        updated_at: string;
      }>
    ).map((row) => ({
      slug: String(row.slug),
      name: String(row.name),
      description: typeof row.description === "string" ? row.description : "",
      is_active: Boolean(row.is_active),
      sort_order: typeof row.sort_order === "number" ? row.sort_order : 100,
      created_at: String(row.created_at),
      updated_at: String(row.updated_at),
      taskCount: taskCountByDept.get(String(row.slug)) ?? 0,
    }));

    return {
      tableReady: true,
      tableCode: null,
      departments,
    };
  } catch (err) {
    console.error("[admin-departments] unexpected error", {
      message: err instanceof Error ? err.message : "unknown",
    });
    return {
      tableReady: false,
      tableCode: "NETWORK",
      departments: [],
    };
  }
}

async function fetchProfilesDirectory(
  adminClient: SupabaseClient
): Promise<ProfileDirectoryEntry[]> {
  const res = await adminClient
    .from("profiles")
    .select("id, email, full_name, last_seen_at")
    .order("last_seen_at", { ascending: false, nullsFirst: false })
    .limit(500);

  if (res.error && res.error.code === "42703") {
    const fallback = await adminClient
      .from("profiles")
      .select("id, email, full_name")
      .order("updated_at", { ascending: false })
      .limit(500);

    if (fallback.error || !Array.isArray(fallback.data)) {
      return [];
    }

    return (
      fallback.data as Array<{
        id: string;
        email: string;
        full_name?: string | null;
      }>
    )
      .filter((row) => typeof row.email === "string" && row.email.includes("@"))
      .map((row) => ({
        id: String(row.id),
        email: String(row.email).trim().toLowerCase(),
        full_name:
          typeof row.full_name === "string" && row.full_name.trim()
            ? row.full_name.trim()
            : null,
        last_seen_at: null,
      }));
  }

  if (res.error || !Array.isArray(res.data)) {
    return [];
  }

  return (
    res.data as Array<{
      id: string;
      email: string;
      full_name?: string | null;
      last_seen_at?: string | null;
    }>
  )
    .filter((row) => typeof row.email === "string" && row.email.includes("@"))
    .map((row) => ({
      id: String(row.id),
      email: String(row.email).trim().toLowerCase(),
      full_name:
        typeof row.full_name === "string" && row.full_name.trim()
          ? row.full_name.trim()
          : null,
      last_seen_at:
        typeof row.last_seen_at === "string" ? row.last_seen_at : null,
    }));
}

export async function loadAdminAccessForAdmin(
  existingSession?: ResolvedAdminSession
): Promise<AdminAccessLoadResult> {
  assertServerOnly();
  if (!existingSession) {
    await requireAdminSession();
  }

  const seniorAdminEnvEmails = Array.from(getAllowedAdminEmails()).sort();
  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return {
      tableReady: false,
      tableCode: "SECRET_MISSING",
      seniorAdminEnvEmails,
      entries: [],
      profiles: [],
    };
  }

  try {
    const [accessRes, profiles] = await Promise.all([
      adminClient
        .from("admin_access")
        .select(
          "email, role, department_slugs, event_slugs, added_by, note, is_active, created_at, updated_at"
        )
        .order("created_at", { ascending: false }),
      fetchProfilesDirectory(adminClient),
    ]);

    if (accessRes.error && accessRes.error.code === "42703") {
      const legacyRes = await adminClient
        .from("admin_access")
        .select("email, role, added_by, note, is_active, created_at, updated_at")
        .order("created_at", { ascending: false });

      if (legacyRes.error) {
        return {
          tableReady: false,
          tableCode: legacyRes.error.code ?? "DB_ERROR",
          seniorAdminEnvEmails,
          entries: [],
          profiles,
        };
      }

      const entries: AdminAccessRecord[] = (
        (legacyRes.data ?? []) as Array<{
          email: string;
          role: string;
          added_by: string;
          note?: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        }>
      ).map((row) => ({
        email: String(row.email).toLowerCase(),
        role: normalizeTeamRole(row.role),
        department_slugs: [],
        event_slugs: [],
        added_by: String(row.added_by),
        note: typeof row.note === "string" && row.note.trim() ? row.note : null,
        is_active: Boolean(row.is_active),
        created_at: String(row.created_at),
        updated_at: String(row.updated_at),
      }));

      return {
        tableReady: true,
        tableCode: null,
        seniorAdminEnvEmails,
        entries,
        profiles,
      };
    }

    if (accessRes.error) {
      console.error("[admin-access] failed to load admin_access table", {
        code: accessRes.error.code ?? null,
        message: accessRes.error.message,
      });
      return {
        tableReady: false,
        tableCode: accessRes.error.code ?? "DB_ERROR",
        seniorAdminEnvEmails,
        entries: [],
        profiles,
      };
    }

    const entries: AdminAccessRecord[] = (
      (accessRes.data ?? []) as Array<{
        email: string;
        role: string;
        department_slugs?: unknown;
        event_slugs?: unknown;
        added_by: string;
        note?: string | null;
        is_active: boolean;
        created_at: string;
        updated_at: string;
      }>
    ).map((row) => ({
      email: String(row.email).toLowerCase(),
      role: normalizeTeamRole(row.role),
      department_slugs: normalizeSlugList(row.department_slugs),
      event_slugs: normalizeSlugList(row.event_slugs),
      added_by: String(row.added_by),
      note: typeof row.note === "string" && row.note.trim() ? row.note : null,
      is_active: Boolean(row.is_active),
      created_at: String(row.created_at),
      updated_at: String(row.updated_at),
    }));

    return {
      tableReady: true,
      tableCode: null,
      seniorAdminEnvEmails,
      entries,
      profiles,
    };
  } catch (err) {
    console.error("[admin-access] unexpected error", {
      message: err instanceof Error ? err.message : "unknown",
    });
    return {
      tableReady: false,
      tableCode: "NETWORK",
      seniorAdminEnvEmails,
      entries: [],
      profiles: [],
    };
  }
}
