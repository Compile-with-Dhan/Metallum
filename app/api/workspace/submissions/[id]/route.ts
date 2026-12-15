import { NextResponse } from "next/server";
import { getWorkspaceSession } from "@/lib/admin-session";
import { WORK_PROOFS_BUCKET } from "@/lib/file-security";
import { createAdminSupabaseClient } from "@/lib/supabase/admin-client";
import { isValidUuid } from "@/lib/validation";

function noStoreJson(body: unknown, status: number): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const member = await getWorkspaceSession();
  if (!member) {
    return noStoreJson({ ok: false, error: "Unauthorized" }, 401);
  }

  const { id } = await context.params;
  const submissionId = typeof id === "string" ? id.trim() : "";
  if (!isValidUuid(submissionId)) {
    return noStoreJson({ ok: false, error: "Invalid submission ID." }, 400);
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return noStoreJson(
      { ok: false, error: "Storage service is not configured." },
      503
    );
  }

  const { data: submission, error: subErr } = await adminClient
    .from("work_submissions")
    .select("id, session_id, user_id, storage_path")
    .eq("id", submissionId)
    .maybeSingle();

  if (subErr || !submission) {
    return noStoreJson({ ok: false, error: "Attachment not found." }, 404);
  }

  if (String(submission.user_id) !== member.sub) {
    return noStoreJson({ ok: false, error: "Forbidden." }, 403);
  }

  const { data: sessionRow, error: sessionErr } = await adminClient
    .from("work_sessions")
    .select("id, status")
    .eq("id", submission.session_id)
    .maybeSingle();

  if (
    sessionErr ||
    !sessionRow ||
    (sessionRow.status !== "active" && sessionRow.status !== "on_break")
  ) {
    return noStoreJson(
      { ok: false, error: "Cannot remove proof after a session is submitted." },
      403
    );
  }

  const { error: deleteErr } = await adminClient
    .from("work_submissions")
    .delete()
    .eq("id", submissionId)
    .eq("user_id", member.sub);

  if (deleteErr) {
    console.error("[workspace-submission-delete] db delete failed", {
      code: deleteErr.code ?? null,
      message: deleteErr.message,
    });
    return noStoreJson(
      { ok: false, error: "Could not remove attachment." },
      500
    );
  }

  if (typeof submission.storage_path === "string" && submission.storage_path) {
    const { error: storageErr } = await adminClient.storage
      .from(WORK_PROOFS_BUCKET)
      .remove([submission.storage_path]);
    if (storageErr) {
      console.error("[workspace-submission-delete] storage remove failed", {
        message: storageErr.message,
      });
    }
  }

  return noStoreJson({ ok: true }, 200);
}
