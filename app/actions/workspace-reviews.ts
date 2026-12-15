"use server";

import { revalidatePath } from "next/cache";
import { requireWorkspaceSession } from "@/lib/admin-session";
import { checkRateLimit } from "@/lib/rate-limit";
import { createAndDispatchNotification } from "@/lib/notifications";
import {
  createAdminSupabaseClient,
  writeAdminAuditLog,
} from "@/lib/supabase/admin";
import { validateReviewSessionInput } from "@/lib/validation";
import { canManageScope } from "@/lib/workspace";

export type WorkspaceReviewActionResult =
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

export async function reviewWorkSessionAction(
  _prevState: WorkspaceReviewActionResult,
  formData: FormData
): Promise<WorkspaceReviewActionResult> {
  const reviewer = await requireWorkspaceSession();
  if (reviewer.role === "team_member") {
    return {
      ok: false,
      error: "Team Members cannot review work submissions.",
    };
  }

  const allowed = await checkRateLimit("workspace-reviews", reviewer.sub, 40, 300);
  if (!allowed) {
    return {
      ok: false,
      error: "Too many review actions. Please wait a moment.",
    };
  }

  const validated = validateReviewSessionInput({
    sessionId: getField(formData, "sessionId"),
    decision: getField(formData, "decision"),
    reviewNote: getField(formData, "reviewNote"),
  });

  if (!validated.data) {
    return {
      ok: false,
      error:
        validated.fieldErrors?.reviewNote ??
        validated.fieldErrors?.decision ??
        "Invalid review input.",
      fieldErrors: validated.fieldErrors as Record<string, string> | undefined,
    };
  }

  const { sessionId, decision, reviewNote } = validated.data;
  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const { data: sessionRow, error: fetchErr } = await adminClient
    .from("work_sessions")
    .select(
      "id, user_id, user_email, task_id, department_slug, event_slug, status"
    )
    .eq("id", sessionId)
    .in("status", ["submitted", "flagged_stale"])
    .maybeSingle();

  if (fetchErr || !sessionRow) {
    return {
      ok: false,
      error: "Completed work submission not found.",
    };
  }

  if (reviewer.role === "team_head" && String(sessionRow.user_id) === reviewer.sub) {
    return {
      ok: false,
      error: "A coordinator cannot review their own session.",
    };
  }

  const deptSlug =
    typeof sessionRow.department_slug === "string"
      ? sessionRow.department_slug
      : null;
  const eventSlug =
    typeof sessionRow.event_slug === "string" ? sessionRow.event_slug : null;

  if (!canManageScope(reviewer, deptSlug, eventSlug)) {
    return {
      ok: false,
      error: "You can only review sessions within your assigned scopes.",
    };
  }

  const nowIso = new Date().toISOString();
  const { error: updateErr } = await adminClient
    .from("work_sessions")
    .update({
      review_status: decision,
      reviewed_by: reviewer.email,
      review_note: reviewNote,
      updated_at: nowIso,
    })
    .eq("id", sessionId);

  if (updateErr) {
    console.error("[workspace-reviews] update failed", {
      code: updateErr.code ?? null,
      message: updateErr.message,
    });
    return { ok: false, error: "Could not save review decision." };
  }

  if (sessionRow.task_id) {
    await adminClient
      .from("work_tasks")
      .update({
        status: decision,
        updated_at: nowIso,
      })
      .eq("id", sessionRow.task_id);
  }

  const decisionTitle =
    decision === "approved"
      ? "Work Submission Approved"
      : "Changes Requested on Work Submission";
  const scopeLabel = [deptSlug, eventSlug].filter(Boolean).join(" / ");
  const scopePrefix = scopeLabel ? ` (${scopeLabel})` : "";
  const noteSuffix = reviewNote ? ` Feedback: ${reviewNote}` : "";
  const notifBody = `Your work session${scopePrefix} was marked ${decision === "approved" ? "Approved" : "Changes Requested"} by ${reviewer.email}.${noteSuffix}`;

  await createAndDispatchNotification({
    recipientEmail: String(sessionRow.user_email).toLowerCase(),
    recipientUserId: String(sessionRow.user_id),
    type: "submission_reviewed",
    title: decisionTitle,
    body: notifBody,
    linkPath: "/workspace?tab=work",
    emailSubject:
      decision === "approved"
        ? "[Metallum 8.0] Work Submission Approved"
        : "[Metallum 8.0] Changes Requested on Work Submission",
    actionLabel: "View Review Feedback",
  });

  await writeAdminAuditLog(
    reviewer.email,
    "work_session_review",
    `${sessionId}:${decision}`
  );
  revalidatePath("/workspace");
  revalidatePath("/admin");

  return {
    ok: true,
    message:
      decision === "approved"
        ? "Submission approved."
        : "Changes requested and member notified.",
  };
}
