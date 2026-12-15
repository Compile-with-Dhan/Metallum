import { getAllowedAdminEmails } from "@/lib/admin-auth";
import type { ResolvedWorkspaceSession } from "@/lib/admin-session";
import type { TeamRole } from "@/lib/admin-types";
import { loadNotificationsForMember } from "@/lib/notifications";
import {
  assertServerOnly,
  createAdminSupabaseClient,
} from "@/lib/supabase/admin-client";
import type {
  AssignableMemberOption,
  PresenceState,
  ReviewQueueSessionRecord,
  TaskPriority,
  TaskStatus,
  TeamPresenceMember,
  WorkspaceDashboardData,
  WorkspaceDepartmentOption,
  WorkspaceEventOption,
  WorkspaceSessionRecord,
  WorkspaceSubmissionItem,
  WorkspaceTaskRecord,
} from "@/lib/workspace-types";

export const STALE_SESSION_THRESHOLD_SECONDS = 8 * 60 * 60;
const ONLINE_WINDOW_MS = 5 * 60 * 1000;

export async function touchMemberLastSeen(
  userId: string,
  email: string,
  fullName?: string | null,
  options?: { throwOnError?: boolean }
): Promise<string> {
  assertServerOnly();
  const nowIso = new Date().toISOString();
  const normalizedEmail = email.trim().toLowerCase();
  const adminClient = createAdminSupabaseClient();

  if (!adminClient) {
    console.error("[presence] touchMemberLastSeen failed", {
      stage: "client",
      message: "Admin Supabase client unavailable",
    });
    if (options?.throwOnError) {
      throw new Error("Admin Supabase client unavailable");
    }
    return nowIso;
  }

  const byId = await adminClient
    .from("profiles")
    .update({ last_seen_at: nowIso })
    .eq("id", userId)
    .select("id");

  if (byId.error) {
    console.error("[presence] touchMemberLastSeen failed", {
      stage: "update-by-id",
      code: byId.error.code ?? null,
      message: byId.error.message,
    });
    if (options?.throwOnError) {
      throw new Error(byId.error.message);
    }
    return nowIso;
  }

  if (Array.isArray(byId.data) && byId.data.length > 0) {
    return nowIso;
  }

  if (normalizedEmail) {
    const byEmail = await adminClient
      .from("profiles")
      .update({ last_seen_at: nowIso })
      .ilike("email", normalizedEmail)
      .select("id");

    if (byEmail.error) {
      console.error("[presence] touchMemberLastSeen failed", {
        stage: "update-by-email",
        code: byEmail.error.code ?? null,
        message: byEmail.error.message,
      });
      if (options?.throwOnError) {
        throw new Error(byEmail.error.message);
      }
      return nowIso;
    }

    if (Array.isArray(byEmail.data) && byEmail.data.length > 0) {
      return nowIso;
    }
  }

  const upsertRes = await adminClient.from("profiles").upsert(
    {
      id: userId,
      email: normalizedEmail,
      full_name: fullName?.trim() || null,
      last_seen_at: nowIso,
    },
    { onConflict: "id" }
  );

  if (upsertRes.error) {
    console.error("[presence] touchMemberLastSeen failed", {
      stage: "upsert",
      code: upsertRes.error.code ?? null,
      message: upsertRes.error.message,
    });
    if (options?.throwOnError) {
      throw new Error(upsertRes.error.message);
    }
  }

  return nowIso;
}

function isMissingTableError(code: string | undefined | null): boolean {
  return code === "PGRST205" || code === "42P01";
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

function normalizeTaskPriority(raw: unknown): TaskPriority {
  if (raw === "low" || raw === "high" || raw === "urgent") {
    return raw;
  }
  return "normal";
}

function normalizeTaskStatus(raw: unknown): TaskStatus {
  if (
    raw === "in_progress" ||
    raw === "submitted" ||
    raw === "approved" ||
    raw === "changes_requested"
  ) {
    return raw;
  }
  return "todo";
}

function normalizeReviewStatus(
  raw: unknown
): "pending" | "approved" | "changes_requested" {
  if (raw === "approved" || raw === "changes_requested") {
    return raw;
  }
  return "pending";
}

function normalizeSessionStatus(
  raw: unknown
): "active" | "on_break" | "submitted" | "flagged_stale" {
  if (
    raw === "active" ||
    raw === "on_break" ||
    raw === "submitted" ||
    raw === "flagged_stale"
  ) {
    return raw;
  }
  return "submitted";
}

function sharesAnyScope(
  aDepts: string[],
  aEvents: string[],
  bDepts: string[],
  bEvents: string[]
): boolean {
  for (const slug of aDepts) {
    if (bDepts.includes(slug)) {
      return true;
    }
  }
  for (const slug of aEvents) {
    if (bEvents.includes(slug)) {
      return true;
    }
  }
  return false;
}

export function canManageScope(
  member: Pick<
    ResolvedWorkspaceSession,
    "role" | "departmentSlugs" | "eventSlugs"
  >,
  departmentSlug: string | null,
  eventSlug: string | null
): boolean {
  if (member.role === "senior_admin" || member.role === "admin") {
    return true;
  }
  if (member.role !== "team_head") {
    return false;
  }
  if (!departmentSlug && !eventSlug) {
    return false;
  }
  if (departmentSlug && !member.departmentSlugs.includes(departmentSlug)) {
    return false;
  }
  if (eventSlug && !member.eventSlugs.includes(eventSlug)) {
    return false;
  }
  return Boolean(
    (departmentSlug && member.departmentSlugs.includes(departmentSlug)) ||
      (eventSlug && member.eventSlugs.includes(eventSlug))
  );
}

export function canAssignToTarget(
  assigner: Pick<
    ResolvedWorkspaceSession,
    "email" | "role" | "departmentSlugs" | "eventSlugs"
  >,
  targetRole: TeamRole,
  targetDeptSlugs: string[],
  targetEventSlugs: string[],
  targetEmail?: string
): boolean {
  if (assigner.role === "senior_admin" || assigner.role === "admin") {
    return true;
  }
  if (assigner.role !== "team_head") {
    return false;
  }
  if (
    targetEmail &&
    targetEmail.trim().toLowerCase() === assigner.email.trim().toLowerCase()
  ) {
    return true;
  }
  if (targetRole !== "team_member") {
    return false;
  }
  return sharesAnyScope(
    assigner.departmentSlugs,
    assigner.eventSlugs,
    targetDeptSlugs,
    targetEventSlugs
  );
}

interface RawSessionRow {
  id: string;
  user_id: string;
  user_email: string;
  task_id?: string | null;
  department_slug?: string | null;
  event_slug?: string | null;
  status: string;
  started_at: string;
  last_resumed_at?: string | null;
  paused_at?: string | null;
  ended_at?: string | null;
  accumulated_seconds?: number | null;
  total_break_seconds?: number | null;
  work_summary?: string | null;
  review_status?: string;
  reviewed_by?: string | null;
  review_note?: string | null;
}

interface RawTaskRow {
  id: string;
  title: string;
  description?: string | null;
  department_slug?: string | null;
  event_slug?: string | null;
  assigned_to_email: string;
  assigned_to_user_id?: string | null;
  assigned_by_email: string;
  priority: string;
  status: string;
  due_at?: string | null;
  created_at: string;
  updated_at: string;
}

function mapSessionRow(
  row: RawSessionRow,
  submissionsMap: Map<string, WorkspaceSubmissionItem[]>
): WorkspaceSessionRecord {
  const id = String(row.id);
  return {
    id,
    user_id: String(row.user_id),
    user_email: String(row.user_email).toLowerCase(),
    task_id: typeof row.task_id === "string" ? row.task_id : null,
    department_slug:
      typeof row.department_slug === "string" ? row.department_slug : null,
    event_slug: typeof row.event_slug === "string" ? row.event_slug : null,
    status: normalizeSessionStatus(row.status),
    started_at: String(row.started_at),
    last_resumed_at:
      typeof row.last_resumed_at === "string" ? row.last_resumed_at : null,
    paused_at: typeof row.paused_at === "string" ? row.paused_at : null,
    ended_at: typeof row.ended_at === "string" ? row.ended_at : null,
    accumulated_seconds:
      typeof row.accumulated_seconds === "number" ? row.accumulated_seconds : 0,
    total_break_seconds:
      typeof row.total_break_seconds === "number" ? row.total_break_seconds : 0,
    work_summary:
      typeof row.work_summary === "string" ? row.work_summary : null,
    review_status: normalizeReviewStatus(row.review_status),
    review_note: typeof row.review_note === "string" ? row.review_note : null,
    submissions: submissionsMap.get(id) ?? [],
  };
}

function mapTaskRow(
  row: RawTaskRow,
  nameByEmail: Map<string, string | null>
): WorkspaceTaskRecord {
  const assigneeEmail = String(row.assigned_to_email).trim().toLowerCase();
  return {
    id: String(row.id),
    title: String(row.title),
    description: typeof row.description === "string" ? row.description : "",
    department_slug:
      typeof row.department_slug === "string" ? row.department_slug : null,
    event_slug: typeof row.event_slug === "string" ? row.event_slug : null,
    assigned_to_email: assigneeEmail,
    assigned_to_name: nameByEmail.get(assigneeEmail) ?? null,
    assigned_to_user_id:
      typeof row.assigned_to_user_id === "string"
        ? row.assigned_to_user_id
        : null,
    assigned_by_email: String(row.assigned_by_email).trim().toLowerCase(),
    priority: normalizeTaskPriority(row.priority),
    status: normalizeTaskStatus(row.status),
    due_at: typeof row.due_at === "string" ? row.due_at : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export async function loadWorkspaceData(
  workspaceSession: ResolvedWorkspaceSession
): Promise<WorkspaceDashboardData> {
  assertServerOnly();
  const normalizedCurrentEmail = workspaceSession.email.trim().toLowerCase();
  const normalizedSession: ResolvedWorkspaceSession = {
    ...workspaceSession,
    email: normalizedCurrentEmail,
  };
  const adminClient = createAdminSupabaseClient();

  if (!adminClient) {
    const fallbackNowIso = new Date().toISOString();
    return {
      session: normalizedSession,
      serverNowIso: fallbackNowIso,
      departments: [],
      events: [],
      openSession: null,
      assignedTasks: [],
      myTasks: [],
      manageableTasks: [],
      recentSessions: [],
      reviewQueue: [],
      presenceMembers: [],
      assignableMembers: [],
      pendingReviewCount: 0,
      notifications: { unreadCount: 0, items: [] },
      tablesReady: false,
      tablesCode: "SECRET_MISSING",
    };
  }

  const serverNowIso = await touchMemberLastSeen(
    normalizedSession.sub,
    normalizedCurrentEmail,
    normalizedSession.fullName
  );
  const nowMs = Date.parse(serverNowIso) || Date.now();
  const isCoordinator = normalizedSession.role !== "team_member";

  const [
    deptRes,
    eventsRes,
    openSessionRes,
    myTasksRes,
    recentSessionsRes,
    notificationsData,
    rosterRes,
    profilesRes,
    allOpenSessionsRes,
    allTasksRes,
    reviewQueueRes,
  ] = await Promise.all([
    adminClient
      .from("work_departments")
      .select("slug, name")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
    adminClient
      .from("events")
      .select("slug, title, quest_code")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("quest_code", { ascending: true }),
    adminClient
      .from("work_sessions")
      .select(
        "id, user_id, user_email, task_id, department_slug, event_slug, status, started_at, last_resumed_at, paused_at, ended_at, accumulated_seconds, total_break_seconds, work_summary, review_status, review_note"
      )
      .eq("user_id", normalizedSession.sub)
      .in("status", ["active", "on_break"])
      .maybeSingle(),
    adminClient
      .from("work_tasks")
      .select(
        "id, title, description, department_slug, event_slug, assigned_to_email, assigned_to_user_id, assigned_by_email, priority, status, due_at, created_at, updated_at"
      )
      .eq("assigned_to_email", normalizedCurrentEmail)
      .order("due_at", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(100),
    adminClient
      .from("work_sessions")
      .select(
        "id, user_id, user_email, task_id, department_slug, event_slug, status, started_at, last_resumed_at, paused_at, ended_at, accumulated_seconds, total_break_seconds, work_summary, review_status, review_note"
      )
      .eq("user_id", normalizedSession.sub)
      .in("status", ["submitted", "flagged_stale"])
      .order("created_at", { ascending: false })
      .limit(20),
    loadNotificationsForMember(normalizedCurrentEmail, 25),
    isCoordinator
      ? adminClient
          .from("admin_access")
          .select("email, role, department_slugs, event_slugs")
          .eq("is_active", true)
      : Promise.resolve({ data: null, error: null }),
    isCoordinator
      ? adminClient
          .from("profiles")
          .select("id, email, full_name, last_seen_at")
          .limit(500)
      : Promise.resolve({ data: null, error: null }),
    isCoordinator
      ? adminClient
          .from("work_sessions")
          .select(
            "id, user_email, department_slug, event_slug, status, started_at, last_resumed_at, paused_at, accumulated_seconds"
          )
          .in("status", ["active", "on_break"])
      : Promise.resolve({ data: null, error: null }),
    isCoordinator
      ? adminClient
          .from("work_tasks")
          .select(
            "id, title, description, department_slug, event_slug, assigned_to_email, assigned_to_user_id, assigned_by_email, priority, status, due_at, created_at, updated_at"
          )
          .order("created_at", { ascending: false })
          .limit(120)
      : Promise.resolve({ data: null, error: null }),
    isCoordinator
      ? adminClient
          .from("work_sessions")
          .select(
            "id, user_id, user_email, task_id, department_slug, event_slug, status, started_at, last_resumed_at, paused_at, ended_at, accumulated_seconds, total_break_seconds, work_summary, review_status, reviewed_by, review_note"
          )
          .in("status", ["submitted", "flagged_stale"])
          .order("ended_at", { ascending: false, nullsFirst: false })
          .order("created_at", { ascending: false })
          .limit(80)
      : Promise.resolve({ data: null, error: null }),
  ]);

  const missingCheck = [
    deptRes.error,
    openSessionRes.error,
    myTasksRes.error,
  ].find((err) => err && isMissingTableError(err.code));

  if (missingCheck) {
    return {
      session: workspaceSession,
      serverNowIso,
      departments: [],
      events: [],
      openSession: null,
      assignedTasks: [],
      myTasks: [],
      manageableTasks: [],
      recentSessions: [],
      reviewQueue: [],
      presenceMembers: [],
      assignableMembers: [],
      pendingReviewCount: 0,
      notifications: { unreadCount: 0, items: [] },
      tablesReady: false,
      tablesCode: missingCheck.code ?? "PGRST205",
    };
  }

  const departments: WorkspaceDepartmentOption[] = (
    (deptRes.data ?? []) as Array<{ slug: string; name: string }>
  ).map((row) => ({
    slug: String(row.slug),
    name: String(row.name),
  }));

  const events: WorkspaceEventOption[] = (
    (eventsRes.data ?? []) as Array<{
      slug: string;
      title: string;
      quest_code: string;
    }>
  ).map((row) => ({
    slug: String(row.slug),
    title: String(row.title),
    quest_code: String(row.quest_code),
  }));

  const profileByEmail = new Map<
    string,
    { id: string; fullName: string | null; lastSeenAt: string | null }
  >();
  const nameByEmail = new Map<string, string | null>();

  if (isCoordinator) {
    for (const p of (profilesRes.data ?? []) as Array<{
      id?: string | null;
      email?: string | null;
      full_name?: string | null;
      last_seen_at?: string | null;
    }>) {
      const email =
        typeof p.email === "string" ? p.email.trim().toLowerCase() : "";
      if (!email) continue;
      const fullName =
        typeof p.full_name === "string" && p.full_name.trim()
          ? p.full_name.trim()
          : null;
      profileByEmail.set(email, {
        id: typeof p.id === "string" ? p.id : "",
        fullName,
        lastSeenAt: typeof p.last_seen_at === "string" ? p.last_seen_at : null,
      });
      nameByEmail.set(email, fullName);
    }
  }

  const myTasksRaw = (myTasksRes.data ?? []) as RawTaskRow[];
  const myTasks = myTasksRaw
    .map((row) => mapTaskRow(row, nameByEmail))
    .sort((a, b) => {
      const aDone = a.status === "approved" ? 1 : 0;
      const bDone = b.status === "approved" ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;
      if (a.due_at && b.due_at) return a.due_at.localeCompare(b.due_at);
      if (a.due_at) return -1;
      if (b.due_at) return 1;
      return b.created_at.localeCompare(a.created_at);
    });

  const assignedTasks = myTasks
    .filter((task) => task.status !== "approved")
    .map((task) => ({
      id: task.id,
      title: task.title,
      department_slug: task.department_slug,
      event_slug: task.event_slug,
      priority: task.priority,
      status: task.status,
      due_at: task.due_at,
    }));

  const allTasksRaw = (allTasksRes.data ?? []) as RawTaskRow[];
  const manageableTasks: WorkspaceTaskRecord[] = isCoordinator
    ? allTasksRaw
        .map((row) => mapTaskRow(row, nameByEmail))
        .filter(
          (task) =>
            workspaceSession.role === "senior_admin" ||
            workspaceSession.role === "admin" ||
            task.assigned_by_email === workspaceSession.email ||
            canManageScope(
              workspaceSession,
              task.department_slug,
              task.event_slug
            )
        )
    : [];

  const taskTitleById = new Map<string, string>();
  for (const t of myTasks) {
    taskTitleById.set(t.id, t.title);
  }
  for (const t of allTasksRaw) {
    taskTitleById.set(String(t.id), String(t.title));
  }

  const openSessionRaw = openSessionRes.data as RawSessionRow | null;
  const recentRaw = (recentSessionsRes.data ?? []) as RawSessionRow[];
  const reviewRaw = (reviewQueueRes.data ?? []) as RawSessionRow[];

  const sessionIdSet = new Set<string>();
  if (openSessionRaw) sessionIdSet.add(String(openSessionRaw.id));
  for (const r of recentRaw) sessionIdSet.add(String(r.id));
  for (const r of reviewRaw) sessionIdSet.add(String(r.id));

  const sessionIds = Array.from(sessionIdSet);
  const submissionsMap = new Map<string, WorkspaceSubmissionItem[]>();

  if (sessionIds.length > 0) {
    const submissionsRes = await adminClient
      .from("work_submissions")
      .select(
        "id, session_id, kind, file_name, external_url, file_size_bytes, mime_type, created_at"
      )
      .in("session_id", sessionIds)
      .order("created_at", { ascending: true });

    if (submissionsRes.error && isMissingTableError(submissionsRes.error.code)) {
      return {
        session: workspaceSession,
        serverNowIso,
        departments,
        events,
        openSession: null,
        assignedTasks: [],
        myTasks: [],
        manageableTasks: [],
        recentSessions: [],
        reviewQueue: [],
        presenceMembers: [],
        assignableMembers: [],
        pendingReviewCount: 0,
        notifications: { unreadCount: 0, items: [] },
        tablesReady: false,
        tablesCode: submissionsRes.error.code ?? "PGRST205",
      };
    }

    for (const sub of (submissionsRes.data ?? []) as Array<{
      id: string;
      session_id: string;
      kind: string;
      file_name: string;
      external_url?: string | null;
      file_size_bytes?: number | null;
      mime_type?: string | null;
      created_at: string;
    }>) {
      const sid = String(sub.session_id);
      const list = submissionsMap.get(sid) ?? [];
      list.push({
        id: String(sub.id),
        kind: sub.kind === "file" ? "file" : "link",
        file_name: String(sub.file_name),
        external_url:
          typeof sub.external_url === "string" ? sub.external_url : null,
        file_size_bytes:
          typeof sub.file_size_bytes === "number" ? sub.file_size_bytes : null,
        mime_type: typeof sub.mime_type === "string" ? sub.mime_type : null,
        created_at: String(sub.created_at),
      });
      submissionsMap.set(sid, list);
    }
  }

  const openSession = openSessionRaw
    ? mapSessionRow(openSessionRaw, submissionsMap)
    : null;
  const recentSessions = recentRaw.map((row) =>
    mapSessionRow(row, submissionsMap)
  );

  const presenceMembers: TeamPresenceMember[] = [];
  const assignableMembers: AssignableMemberOption[] = [];
  const rosterRoleByEmail = new Map<string, TeamRole>();

  if (isCoordinator) {
    const openByEmail = new Map<
      string,
      {
        id: string;
        started_at: string;
        last_resumed_at: string | null;
        paused_at: string | null;
        accumulated_seconds: number;
        department_slug: string | null;
        event_slug: string | null;
        status: "active" | "on_break";
      }
    >();

    for (const row of (allOpenSessionsRes.data ?? []) as Array<{
      id: string;
      user_email: string;
      department_slug?: string | null;
      event_slug?: string | null;
      status: string;
      started_at: string;
      last_resumed_at?: string | null;
      paused_at?: string | null;
      accumulated_seconds?: number | null;
    }>) {
      const email = String(row.user_email).trim().toLowerCase();
      openByEmail.set(email, {
        id: String(row.id),
        started_at: String(row.started_at),
        last_resumed_at:
          typeof row.last_resumed_at === "string" ? row.last_resumed_at : null,
        paused_at: typeof row.paused_at === "string" ? row.paused_at : null,
        accumulated_seconds:
          typeof row.accumulated_seconds === "number"
            ? row.accumulated_seconds
            : 0,
        department_slug:
          typeof row.department_slug === "string" ? row.department_slug : null,
        event_slug:
          typeof row.event_slug === "string" ? row.event_slug : null,
        status: row.status === "on_break" ? "on_break" : "active",
      });
    }

    const rosterMap = new Map<
      string,
      {
        email: string;
        role: TeamRole;
        departmentSlugs: string[];
        eventSlugs: string[];
      }
    >();

    for (const rawEnvEmail of getAllowedAdminEmails()) {
      const envEmail = rawEnvEmail.trim().toLowerCase();
      if (!envEmail) continue;
      rosterMap.set(envEmail, {
        email: envEmail,
        role: "senior_admin",
        departmentSlugs: [],
        eventSlugs: [],
      });
      rosterRoleByEmail.set(envEmail, "senior_admin");
    }

    for (const row of (rosterRes.data ?? []) as Array<{
      email: string;
      role: string;
      department_slugs?: unknown;
      event_slugs?: unknown;
    }>) {
      const email = String(row.email).trim().toLowerCase();
      if (!email || rosterMap.has(email)) continue;
      const role = normalizeTeamRole(row.role);
      rosterMap.set(email, {
        email,
        role,
        departmentSlugs: normalizeSlugList(row.department_slugs),
        eventSlugs: normalizeSlugList(row.event_slugs),
      });
      rosterRoleByEmail.set(email, role);
    }

    for (const member of rosterMap.values()) {
      const profile = profileByEmail.get(member.email);
      const open = openByEmail.get(member.email) ?? null;
      const lastSeenAt = profile?.lastSeenAt ?? null;
      const lastSeenMs = lastSeenAt ? Date.parse(lastSeenAt) : Number.NaN;
      const isOnlineRecent =
        Number.isFinite(lastSeenMs) && nowMs - lastSeenMs <= ONLINE_WINDOW_MS;

      let presenceState: PresenceState = "offline";
      if (open) {
        presenceState = open.status === "on_break" ? "on_break" : "working";
      } else if (isOnlineRecent) {
        presenceState = "online";
      }

      if (
        canAssignToTarget(
          workspaceSession,
          member.role,
          member.departmentSlugs,
          member.eventSlugs,
          member.email
        )
      ) {
        assignableMembers.push({
          email: member.email,
          fullName: profile?.fullName ?? null,
          userId: profile?.id || null,
          role: member.role,
          departmentSlugs: member.departmentSlugs,
          eventSlugs: member.eventSlugs,
          presenceState,
        });
      }

      if (workspaceSession.role === "team_head") {
        const isSelf = member.email === normalizedCurrentEmail;
        const hasSharedScope = sharesAnyScope(
          workspaceSession.departmentSlugs,
          workspaceSession.eventSlugs,
          member.departmentSlugs,
          member.eventSlugs
        );
        if (!isSelf && !hasSharedScope) {
          continue;
        }
      }

      let activeSession = null;
      if (open) {
        const startedMs = Date.parse(open.started_at);
        const ageSec = Number.isFinite(startedMs)
          ? Math.max(0, Math.floor((nowMs - startedMs) / 1000))
          : 0;
        activeSession = {
          ...open,
          isStale: ageSec >= STALE_SESSION_THRESHOLD_SECONDS,
        };
      }

      presenceMembers.push({
        email: member.email,
        fullName: profile?.fullName ?? null,
        role: member.role,
        departmentSlugs: member.departmentSlugs,
        eventSlugs: member.eventSlugs,
        presenceState,
        lastSeenAt,
        activeSession,
      });
    }

    const orderWeight: Record<PresenceState, number> = {
      working: 0,
      on_break: 1,
      online: 2,
      offline: 3,
    };

    presenceMembers.sort((a, b) => {
      const diff = orderWeight[a.presenceState] - orderWeight[b.presenceState];
      if (diff !== 0) return diff;
      return a.email.localeCompare(b.email);
    });

    assignableMembers.sort((a, b) => {
      const diff = orderWeight[a.presenceState] - orderWeight[b.presenceState];
      if (diff !== 0) return diff;
      return a.email.localeCompare(b.email);
    });
  }

  const reviewQueue: ReviewQueueSessionRecord[] = isCoordinator
    ? reviewRaw
        .map((row) => {
          const base = mapSessionRow(row, submissionsMap);
          const profile = profileByEmail.get(base.user_email);
          const memberName =
            profile?.fullName ?? base.user_email.split("@")[0] ?? base.user_email;
          return {
            ...base,
            member_name: memberName,
            member_role: rosterRoleByEmail.get(base.user_email) ?? "team_member",
            task_title: base.task_id
              ? (taskTitleById.get(base.task_id) ?? null)
              : null,
            reviewed_by:
              typeof row.reviewed_by === "string" ? row.reviewed_by : null,
          };
        })
        .filter((item) =>
          canManageScope(
            workspaceSession,
            item.department_slug,
            item.event_slug
          )
        )
    : [];

  const pendingReviewCount = reviewQueue.filter(
    (item) => item.review_status === "pending"
  ).length;

  return {
    session: normalizedSession,
    serverNowIso,
    departments,
    events,
    openSession,
    assignedTasks,
    myTasks,
    manageableTasks,
    recentSessions,
    reviewQueue,
    presenceMembers,
    assignableMembers,
    pendingReviewCount,
    notifications: notificationsData,
    tablesReady: true,
    tablesCode: null,
  };
}
