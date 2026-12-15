"use server";

import { revalidatePath } from "next/cache";
import { requireWorkspaceSession } from "@/lib/admin-session";
import { checkRateLimit } from "@/lib/rate-limit";
import { createAdminSupabaseClient, writeAdminAuditLog } from "@/lib/supabase/admin";
import {
  isValidUuid,
  validateStartWorkInput,
  validateStopWorkInput,
} from "@/lib/validation";
import { STALE_SESSION_THRESHOLD_SECONDS } from "@/lib/workspace";

export type WorkspaceTimerActionResult =
  | {
      ok: true;
      message: string;
      error?: never;
      fieldErrors?: never;
    }
  | {
      ok: false;
      message?: never;
      error: string;
      fieldErrors?: Record<string, string>;
    };

function getField(formData: FormData, key: string): string {
  const raw = formData.get(key);
  return typeof raw === "string" ? raw : "";
}

async function touchProfileLastSeen(userId: string, nowIso: string): Promise<void> {
  const adminClient = createAdminSupabaseClient();
  if (!adminClient) return;
  await adminClient
    .from("profiles")
    .update({ last_seen_at: nowIso })
    .eq("id", userId);
}

export async function startWorkSessionAction(
  _prevState: WorkspaceTimerActionResult,
  formData: FormData
): Promise<WorkspaceTimerActionResult> {
  const member = await requireWorkspaceSession();
  const allowed = await checkRateLimit("workspace-timer", member.sub, 30, 300);
  if (!allowed) {
    return {
      ok: false,
      error: "Too many timer actions. Please wait a moment.",
    };
  }

  const validated = validateStartWorkInput({
    departmentSlug: getField(formData, "departmentSlug"),
    eventSlug: getField(formData, "eventSlug"),
    taskId: getField(formData, "taskId"),
  });

  if (!validated.data) {
    return {
      ok: false,
      error:
        validated.fieldErrors?.scope ?? "Please check the selected session options.",
      fieldErrors: validated.fieldErrors as Record<string, string> | undefined,
    };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const { departmentSlug, eventSlug, taskId } = validated.data;
  let resolvedDepartmentSlug = departmentSlug;
  let resolvedEventSlug = eventSlug;

  if (departmentSlug) {
    const { data: dept, error: deptErr } = await adminClient
      .from("work_departments")
      .select("slug, is_active")
      .eq("slug", departmentSlug)
      .maybeSingle();

    if (deptErr || !dept || !dept.is_active) {
      return {
        ok: false,
        error: "Selected department is unavailable.",
        fieldErrors: { departmentSlug: "Choose an active department." },
      };
    }
  }

  if (eventSlug) {
    const { data: ev, error: evErr } = await adminClient
      .from("events")
      .select("slug, is_active")
      .eq("slug", eventSlug)
      .maybeSingle();

    if (evErr || !ev || !ev.is_active) {
      return {
        ok: false,
        error: "Selected event is unavailable.",
        fieldErrors: { eventSlug: "Choose an active event." },
      };
    }
  }

  let currentTaskStatus: string | null = null;
  if (taskId) {
    const { data: task, error: taskErr } = await adminClient
      .from("work_tasks")
      .select("id, assigned_to_email, department_slug, event_slug, status")
      .eq("id", taskId)
      .maybeSingle();

    if (
      taskErr ||
      !task ||
      String(task.assigned_to_email).toLowerCase() !== member.email
    ) {
      return {
        ok: false,
        error: "Selected task was not found on your queue.",
        fieldErrors: { taskId: "Choose one of your assigned tasks." },
      };
    }

    currentTaskStatus = String(task.status);
    if (!resolvedDepartmentSlug && typeof task.department_slug === "string") {
      resolvedDepartmentSlug = task.department_slug;
    }
    if (!resolvedEventSlug && typeof task.event_slug === "string") {
      resolvedEventSlug = task.event_slug;
    }
  }

  const nowIso = new Date().toISOString();
  const { error: insertErr } = await adminClient.from("work_sessions").insert({
    user_id: member.sub,
    user_email: member.email,
    task_id: taskId,
    department_slug: resolvedDepartmentSlug,
    event_slug: resolvedEventSlug,
    status: "active",
    started_at: nowIso,
    last_resumed_at: nowIso,
    accumulated_seconds: 0,
    total_break_seconds: 0,
  });

  if (insertErr) {
    if (insertErr.code === "23505") {
      return {
        ok: false,
        error: "You already have an active work session.",
      };
    }
    console.error("[workspace-timer] start failed", {
      code: insertErr.code ?? null,
      message: insertErr.message,
    });
    return { ok: false, error: "Could not start work session." };
  }

  if (
    taskId &&
    (currentTaskStatus === "todo" || currentTaskStatus === "changes_requested")
  ) {
    await adminClient
      .from("work_tasks")
      .update({ status: "in_progress", updated_at: nowIso })
      .eq("id", taskId);
  }

  await touchProfileLastSeen(member.sub, nowIso);
  revalidatePath("/workspace");

  return { ok: true, message: "Work session started." };
}

export async function pauseWorkSessionAction(
  sessionId: string
): Promise<WorkspaceTimerActionResult> {
  const member = await requireWorkspaceSession();
  const allowed = await checkRateLimit("workspace-timer", member.sub, 30, 300);
  if (!allowed) {
    return {
      ok: false,
      error: "Too many timer actions. Please wait a moment.",
    };
  }

  const normalizedId = typeof sessionId === "string" ? sessionId.trim() : "";
  if (!isValidUuid(normalizedId)) {
    return { ok: false, error: "Invalid work session." };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const { data: row, error: fetchErr } = await adminClient
    .from("work_sessions")
    .select("id, user_id, status, started_at, last_resumed_at, accumulated_seconds")
    .eq("id", normalizedId)
    .eq("user_id", member.sub)
    .maybeSingle();

  if (fetchErr || !row || row.status !== "active") {
    return { ok: false, error: "Active session not found." };
  }

  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const resumeSource = row.last_resumed_at ?? row.started_at;
  const resumeMs = Date.parse(String(resumeSource));
  const workDelta = Number.isFinite(resumeMs)
    ? Math.max(0, Math.floor((nowMs - resumeMs) / 1000))
    : 0;
  const nextAccumulated =
    (typeof row.accumulated_seconds === "number" ? row.accumulated_seconds : 0) +
    workDelta;

  const { data: updated, error: updateErr } = await adminClient
    .from("work_sessions")
    .update({
      accumulated_seconds: nextAccumulated,
      paused_at: nowIso,
      status: "on_break",
      updated_at: nowIso,
    })
    .eq("id", normalizedId)
    .eq("user_id", member.sub)
    .eq("status", "active")
    .select("id")
    .maybeSingle();

  if (updateErr || !updated) {
    return { ok: false, error: "Could not pause work session." };
  }

  await touchProfileLastSeen(member.sub, nowIso);
  revalidatePath("/workspace");

  return { ok: true, message: "Session paused for break." };
}

export async function resumeWorkSessionAction(
  sessionId: string
): Promise<WorkspaceTimerActionResult> {
  const member = await requireWorkspaceSession();
  const allowed = await checkRateLimit("workspace-timer", member.sub, 30, 300);
  if (!allowed) {
    return {
      ok: false,
      error: "Too many timer actions. Please wait a moment.",
    };
  }

  const normalizedId = typeof sessionId === "string" ? sessionId.trim() : "";
  if (!isValidUuid(normalizedId)) {
    return { ok: false, error: "Invalid work session." };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const { data: row, error: fetchErr } = await adminClient
    .from("work_sessions")
    .select("id, user_id, status, paused_at, total_break_seconds")
    .eq("id", normalizedId)
    .eq("user_id", member.sub)
    .maybeSingle();

  if (fetchErr || !row || row.status !== "on_break") {
    return { ok: false, error: "Paused session not found." };
  }

  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const pausedMs = row.paused_at ? Date.parse(String(row.paused_at)) : nowMs;
  const breakDelta = Number.isFinite(pausedMs)
    ? Math.max(0, Math.floor((nowMs - pausedMs) / 1000))
    : 0;
  const nextBreakSeconds =
    (typeof row.total_break_seconds === "number" ? row.total_break_seconds : 0) +
    breakDelta;

  const { data: updated, error: updateErr } = await adminClient
    .from("work_sessions")
    .update({
      total_break_seconds: nextBreakSeconds,
      last_resumed_at: nowIso,
      paused_at: null,
      status: "active",
      updated_at: nowIso,
    })
    .eq("id", normalizedId)
    .eq("user_id", member.sub)
    .eq("status", "on_break")
    .select("id")
    .maybeSingle();

  if (updateErr || !updated) {
    return { ok: false, error: "Could not resume work session." };
  }

  await touchProfileLastSeen(member.sub, nowIso);
  revalidatePath("/workspace");

  return { ok: true, message: "Work session resumed." };
}

export async function stopWorkSessionAction(
  _prevState: WorkspaceTimerActionResult,
  formData: FormData
): Promise<WorkspaceTimerActionResult> {
  const member = await requireWorkspaceSession();
  const allowed = await checkRateLimit("workspace-timer", member.sub, 30, 300);
  if (!allowed) {
    return {
      ok: false,
      error: "Too many timer actions. Please wait a moment.",
    };
  }

  const validated = validateStopWorkInput({
    sessionId: getField(formData, "sessionId"),
    workSummary: getField(formData, "workSummary"),
    proofLabel: getField(formData, "proofLabel"),
    proofUrl: getField(formData, "proofUrl"),
  });

  if (!validated.data) {
    return {
      ok: false,
      error: "Please fix the highlighted fields before submitting.",
      fieldErrors: validated.fieldErrors as Record<string, string> | undefined,
    };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const { sessionId, workSummary, proofLabel, proofUrl } = validated.data;

  const { data: row, error: fetchErr } = await adminClient
    .from("work_sessions")
    .select(
      "id, user_id, task_id, status, started_at, last_resumed_at, paused_at, accumulated_seconds, total_break_seconds"
    )
    .eq("id", sessionId)
    .eq("user_id", member.sub)
    .in("status", ["active", "on_break"])
    .maybeSingle();

  if (fetchErr || !row) {
    return { ok: false, error: "Open work session not found." };
  }

  const { count: existingSubmissionsCount, error: countErr } = await adminClient
    .from("work_submissions")
    .select("id", { count: "exact", head: true })
    .eq("session_id", sessionId);

  if (countErr) {
    return { ok: false, error: "Could not verify attached work proof." };
  }

  if ((existingSubmissionsCount ?? 0) === 0 && !proofUrl) {
    return {
      ok: false,
      error:
        "Attach at least one work link (or file upload) before stopping your session.",
      fieldErrors: {
        proofUrl: "Provide a valid https:// work link before going offline.",
      },
    };
  }

  if (proofUrl) {
    let fallbackHost = "Proof Link";
    try {
      fallbackHost = new URL(proofUrl).hostname;
    } catch {
      fallbackHost = "Proof Link";
    }

    const { error: subErr } = await adminClient.from("work_submissions").insert({
      session_id: sessionId,
      task_id: row.task_id ?? null,
      user_id: member.sub,
      kind: "link",
      file_name: proofLabel ?? fallbackHost,
      external_url: proofUrl,
    });

    if (subErr) {
      console.error("[workspace-timer] proof link insert failed", {
        code: subErr.code ?? null,
        message: subErr.message,
      });
      return { ok: false, error: "Could not save proof link." };
    }
  }

  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  let finalWorkSeconds =
    typeof row.accumulated_seconds === "number" ? row.accumulated_seconds : 0;
  let finalBreakSeconds =
    typeof row.total_break_seconds === "number" ? row.total_break_seconds : 0;

  if (row.status === "active") {
    const resumeSource = row.last_resumed_at ?? row.started_at;
    const resumeMs = Date.parse(String(resumeSource));
    if (Number.isFinite(resumeMs)) {
      finalWorkSeconds += Math.max(0, Math.floor((nowMs - resumeMs) / 1000));
    }
  } else if (row.status === "on_break" && row.paused_at) {
    const pausedMs = Date.parse(String(row.paused_at));
    if (Number.isFinite(pausedMs)) {
      finalBreakSeconds += Math.max(0, Math.floor((nowMs - pausedMs) / 1000));
    }
  }

  const { data: updated, error: updateErr } = await adminClient
    .from("work_sessions")
    .update({
      status: "submitted",
      ended_at: nowIso,
      paused_at: null,
      accumulated_seconds: finalWorkSeconds,
      total_break_seconds: finalBreakSeconds,
      work_summary: workSummary,
      review_status: "pending",
      updated_at: nowIso,
    })
    .eq("id", sessionId)
    .eq("user_id", member.sub)
    .in("status", ["active", "on_break"])
    .select("id")
    .maybeSingle();

  if (updateErr || !updated) {
    return { ok: false, error: "Could not finalize work session." };
  }

  if (row.task_id) {
    await adminClient
      .from("work_tasks")
      .update({ status: "submitted", updated_at: nowIso })
      .eq("id", row.task_id);
  }

  await touchProfileLastSeen(member.sub, nowIso);
  revalidatePath("/workspace");
  revalidatePath("/admin");

  return { ok: true, message: "Work session submitted." };
}

export async function forceCloseStaleSessionAction(
  sessionId: string
): Promise<WorkspaceTimerActionResult> {
  const member = await requireWorkspaceSession();
  if (member.role === "team_member") {
    return {
      ok: false,
      error: "Only Coordinators or Team Heads can close stale sessions.",
    };
  }

  const allowed = await checkRateLimit("workspace-timer", member.sub, 30, 300);
  if (!allowed) {
    return {
      ok: false,
      error: "Too many actions. Please wait a moment.",
    };
  }

  const normalizedId = typeof sessionId === "string" ? sessionId.trim() : "";
  if (!isValidUuid(normalizedId)) {
    return { ok: false, error: "Invalid work session identifier." };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const { data: row, error: fetchErr } = await adminClient
    .from("work_sessions")
    .select(
      "id, user_id, user_email, department_slug, event_slug, status, started_at, last_resumed_at, paused_at, accumulated_seconds, total_break_seconds, work_summary"
    )
    .eq("id", normalizedId)
    .in("status", ["active", "on_break"])
    .maybeSingle();

  if (fetchErr || !row) {
    return { ok: false, error: "Open session not found." };
  }

  if (member.role === "team_head") {
    const deptMatch =
      typeof row.department_slug === "string" &&
      member.departmentSlugs.includes(row.department_slug);
    const eventMatch =
      typeof row.event_slug === "string" &&
      member.eventSlugs.includes(row.event_slug);
    const isSelf =
      String(row.user_email).toLowerCase() === member.email.toLowerCase();

    if (!isSelf && !deptMatch && !eventMatch) {
      return {
        ok: false,
        error: "You can only close stale sessions within your assigned scopes.",
      };
    }
  }

  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  let finalWorkSeconds =
    typeof row.accumulated_seconds === "number" ? row.accumulated_seconds : 0;
  let finalBreakSeconds =
    typeof row.total_break_seconds === "number" ? row.total_break_seconds : 0;

  if (row.status === "active") {
    const resumeSource = row.last_resumed_at ?? row.started_at;
    const resumeMs = Date.parse(String(resumeSource));
    if (Number.isFinite(resumeMs)) {
      const rawDelta = Math.max(0, Math.floor((nowMs - resumeMs) / 1000));
      finalWorkSeconds += Math.min(rawDelta, STALE_SESSION_THRESHOLD_SECONDS);
    }
  } else if (row.status === "on_break" && row.paused_at) {
    const pausedMs = Date.parse(String(row.paused_at));
    if (Number.isFinite(pausedMs)) {
      const rawDelta = Math.max(0, Math.floor((nowMs - pausedMs) / 1000));
      finalBreakSeconds += Math.min(rawDelta, STALE_SESSION_THRESHOLD_SECONDS);
    }
  }

  const summary =
    typeof row.work_summary === "string" && row.work_summary.trim()
      ? row.work_summary.trim()
      : "Force-closed as stale session by coordinator.";

  const { data: updated, error: updateErr } = await adminClient
    .from("work_sessions")
    .update({
      status: "flagged_stale",
      ended_at: nowIso,
      paused_at: null,
      accumulated_seconds: finalWorkSeconds,
      total_break_seconds: finalBreakSeconds,
      work_summary: summary,
      updated_at: nowIso,
    })
    .eq("id", normalizedId)
    .in("status", ["active", "on_break"])
    .select("id")
    .maybeSingle();

  if (updateErr || !updated) {
    return { ok: false, error: "Could not force-close stale session." };
  }

  await writeAdminAuditLog(
    member.email,
    "force_close_stale_session",
    `${String(row.user_email).toLowerCase()}:${normalizedId}`
  );
  revalidatePath("/workspace");

  return { ok: true, message: "Stale session force-closed." };
}
