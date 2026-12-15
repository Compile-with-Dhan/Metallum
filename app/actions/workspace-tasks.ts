"use server";

import { revalidatePath } from "next/cache";
import { isEnvSeniorAdmin } from "@/lib/admin-auth";
import { requireWorkspaceSession } from "@/lib/admin-session";
import type { TeamRole } from "@/lib/admin-types";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  createAdminSupabaseClient,
  writeAdminAuditLog,
} from "@/lib/supabase/admin";
import { isValidUuid, validateCreateTaskInput } from "@/lib/validation";
import { canAssignToTarget, canManageScope } from "@/lib/workspace";

export type WorkspaceTaskActionResult =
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
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

export async function createWorkTaskAction(
  _prevState: WorkspaceTaskActionResult,
  formData: FormData
): Promise<WorkspaceTaskActionResult> {
  const actor = await requireWorkspaceSession();
  if (actor.role === "team_member") {
    return {
      ok: false,
      error: "Team Members cannot assign tasks.",
    };
  }

  const allowed = await checkRateLimit("workspace-tasks", actor.sub, 30, 300);
  if (!allowed) {
    return {
      ok: false,
      error: "Too many task actions. Please wait a moment.",
    };
  }

  const validated = validateCreateTaskInput({
    title: getField(formData, "title"),
    description: getField(formData, "description"),
    departmentSlug: getField(formData, "departmentSlug"),
    eventSlug: getField(formData, "eventSlug"),
    assignedToEmail: getField(formData, "assignedToEmail"),
    priority: getField(formData, "priority"),
    dueAt: getField(formData, "dueAt"),
  });

  if (!validated.data) {
    return {
      ok: false,
      error:
        validated.fieldErrors?.scope ??
        "Please fix the highlighted task fields.",
      fieldErrors: validated.fieldErrors as Record<string, string> | undefined,
    };
  }

  const data = validated.data;
  if (!canManageScope(actor, data.departmentSlug, data.eventSlug)) {
    return {
      ok: false,
      error: "You can only assign tasks within your assigned scopes.",
      fieldErrors: {
        scope: "Choose a department or event assigned to your role.",
      },
    };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  if (data.departmentSlug) {
    const { data: dept, error: deptErr } = await adminClient
      .from("work_departments")
      .select("slug, is_active")
      .eq("slug", data.departmentSlug)
      .maybeSingle();

    if (deptErr || !dept || !dept.is_active) {
      return {
        ok: false,
        error: "Selected department is unavailable.",
        fieldErrors: { departmentSlug: "Choose an active department." },
      };
    }
  }

  if (data.eventSlug) {
    const { data: ev, error: evErr } = await adminClient
      .from("events")
      .select("slug, is_active")
      .eq("slug", data.eventSlug)
      .maybeSingle();

    if (evErr || !ev || !ev.is_active) {
      return {
        ok: false,
        error: "Selected event is unavailable.",
        fieldErrors: { eventSlug: "Choose an active event." },
      };
    }
  }

  let targetRole: TeamRole = "team_member";
  let targetDeptSlugs: string[] = [];
  let targetEventSlugs: string[] = [];

  if (isEnvSeniorAdmin(data.assignedToEmail)) {
    targetRole = "senior_admin";
  } else {
    const { data: accessRow, error: accessErr } = await adminClient
      .from("admin_access")
      .select("role, is_active, department_slugs, event_slugs")
      .eq("email", data.assignedToEmail)
      .eq("is_active", true)
      .maybeSingle();

    if (accessErr || !accessRow || !accessRow.is_active) {
      return {
        ok: false,
        error: "Assignee must be an active member of the team roster.",
        fieldErrors: {
          assignedToEmail: "Select an active team member from the roster.",
        },
      };
    }

    targetRole = normalizeTeamRole(accessRow.role);
    targetDeptSlugs = normalizeSlugList(accessRow.department_slugs);
    targetEventSlugs = normalizeSlugList(accessRow.event_slugs);
  }

  if (
    !canAssignToTarget(
      actor,
      targetRole,
      targetDeptSlugs,
      targetEventSlugs,
      data.assignedToEmail
    )
  ) {
    return {
      ok: false,
      error: "You cannot assign tasks to this member.",
      fieldErrors: {
        assignedToEmail:
          "Team Heads can assign only to Team Members in their scopes or themselves.",
      },
    };
  }

  const { data: profileRow } = await adminClient
    .from("profiles")
    .select("id")
    .ilike("email", data.assignedToEmail)
    .maybeSingle();

  const matchedProfileId =
    profileRow && typeof profileRow.id === "string" ? profileRow.id : null;

  const { data: insertedTask, error: insertErr } = await adminClient
    .from("work_tasks")
    .insert({
      title: data.title,
      description: data.description,
      department_slug: data.departmentSlug,
      event_slug: data.eventSlug,
      assigned_to_email: data.assignedToEmail,
      assigned_to_user_id: matchedProfileId,
      assigned_by_email: actor.email,
      priority: data.priority,
      status: "todo",
      due_at: data.dueAt,
    })
    .select("id")
    .single();

  if (insertErr || !insertedTask) {
    console.error("[workspace-tasks] create failed", {
      code: insertErr?.code ?? null,
      message: insertErr?.message ?? "unknown",
    });
    return { ok: false, error: "Could not create task." };
  }

  const scopeLabel = [data.departmentSlug, data.eventSlug]
    .filter(Boolean)
    .join(" / ");
  const dueText = data.dueAt ? ` Due ${data.dueAt.slice(0, 16).replace("T", " ")} UTC.` : "";
  const notifBody = `${actor.email} assigned you a ${data.priority} priority task (${scopeLabel}).${dueText}`;

  const { error: notifErr } = await adminClient.from("notifications").insert({
    recipient_email: data.assignedToEmail,
    recipient_user_id: matchedProfileId,
    type: "task_assigned",
    title: `New Task Assigned: ${data.title.slice(0, 120)}`,
    body: notifBody.slice(0, 1000),
    link_path: "/workspace?tab=tasks",
    email_status: "pending",
  });

  if (notifErr) {
    console.error("[workspace-tasks] notification insert failed", {
      code: notifErr.code ?? null,
      message: notifErr.message,
    });
  }

  await writeAdminAuditLog(
    actor.email,
    "work_task_create",
    `${data.assignedToEmail}:${String(insertedTask.id)}`
  );
  revalidatePath("/workspace");
  revalidatePath("/admin");

  return {
    ok: true,
    message: `Assigned "${data.title}" to ${data.assignedToEmail}.`,
  };
}

export async function updateWorkTaskStatusAction(
  taskId: string,
  nextStatus: "todo" | "in_progress" | "approved" | "changes_requested"
): Promise<WorkspaceTaskActionResult> {
  const actor = await requireWorkspaceSession();
  if (actor.role === "team_member") {
    return {
      ok: false,
      error: "Team Members cannot modify team task status.",
    };
  }

  const allowed = await checkRateLimit("workspace-tasks", actor.sub, 30, 300);
  if (!allowed) {
    return {
      ok: false,
      error: "Too many task actions. Please wait a moment.",
    };
  }

  const normalizedId = typeof taskId === "string" ? taskId.trim() : "";
  if (!isValidUuid(normalizedId)) {
    return { ok: false, error: "Invalid task identifier." };
  }

  if (
    nextStatus !== "todo" &&
    nextStatus !== "in_progress" &&
    nextStatus !== "approved" &&
    nextStatus !== "changes_requested"
  ) {
    return { ok: false, error: "Invalid task status." };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const { data: taskRow, error: fetchErr } = await adminClient
    .from("work_tasks")
    .select("id, department_slug, event_slug")
    .eq("id", normalizedId)
    .maybeSingle();

  if (fetchErr || !taskRow) {
    return { ok: false, error: "Task not found." };
  }

  if (
    !canManageScope(
      actor,
      typeof taskRow.department_slug === "string" ? taskRow.department_slug : null,
      typeof taskRow.event_slug === "string" ? taskRow.event_slug : null
    )
  ) {
    return {
      ok: false,
      error: "You can only update tasks within your assigned scopes.",
    };
  }

  const { error: updateErr } = await adminClient
    .from("work_tasks")
    .update({
      status: nextStatus,
      updated_at: new Date().toISOString(),
    })
    .eq("id", normalizedId);

  if (updateErr) {
    return { ok: false, error: "Could not update task status." };
  }

  await writeAdminAuditLog(
    actor.email,
    "work_task_status_update",
    `${normalizedId}:${nextStatus}`
  );
  revalidatePath("/workspace");

  return { ok: true, message: "Task status updated." };
}

export async function deleteWorkTaskAction(
  taskId: string
): Promise<WorkspaceTaskActionResult> {
  const actor = await requireWorkspaceSession();
  if (actor.role === "team_member") {
    return {
      ok: false,
      error: "Team Members cannot delete tasks.",
    };
  }

  const allowed = await checkRateLimit("workspace-tasks", actor.sub, 30, 300);
  if (!allowed) {
    return {
      ok: false,
      error: "Too many task actions. Please wait a moment.",
    };
  }

  const normalizedId = typeof taskId === "string" ? taskId.trim() : "";
  if (!isValidUuid(normalizedId)) {
    return { ok: false, error: "Invalid task identifier." };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const { data: taskRow, error: fetchErr } = await adminClient
    .from("work_tasks")
    .select("id, assigned_by_email")
    .eq("id", normalizedId)
    .maybeSingle();

  if (fetchErr || !taskRow) {
    return { ok: false, error: "Task not found." };
  }

  const isCoordinator =
    actor.role === "senior_admin" || actor.role === "admin";
  const isCreatorHead =
    actor.role === "team_head" &&
    String(taskRow.assigned_by_email).toLowerCase() === actor.email;

  if (!isCoordinator && !isCreatorHead) {
    return {
      ok: false,
      error: "Only Senior Admins, Admins, or the creator can delete a task.",
    };
  }

  const { count: sessionsCount, error: countErr } = await adminClient
    .from("work_sessions")
    .select("id", { count: "exact", head: true })
    .eq("task_id", normalizedId);

  if (countErr) {
    return { ok: false, error: "Could not verify task work sessions." };
  }

  if ((sessionsCount ?? 0) > 0) {
    return {
      ok: false,
      error: "Cannot delete a task that already has logged work sessions.",
    };
  }

  const { error: deleteErr } = await adminClient
    .from("work_tasks")
    .delete()
    .eq("id", normalizedId);

  if (deleteErr) {
    return { ok: false, error: "Could not delete task." };
  }

  await writeAdminAuditLog(actor.email, "work_task_delete", normalizedId);
  revalidatePath("/workspace");

  return { ok: true, message: "Task deleted." };
}
