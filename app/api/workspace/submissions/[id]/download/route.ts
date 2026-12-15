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

function buildContentDisposition(fileName: string): string {
  const asciiName =
    fileName
      .replace(/["\\;\r\n]/g, "_")
      .replace(/[^\x20-\x7e]/g, "_")
      .trim() || "work-proof";
  const encodedName = encodeURIComponent(fileName);
  return `attachment; filename="${asciiName}"; filename*=UTF-8''${encodedName}`;
}

export async function GET(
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
    .select("id, session_id, user_id, kind, file_name, storage_path, mime_type")
    .eq("id", submissionId)
    .eq("kind", "file")
    .maybeSingle();

  if (
    subErr ||
    !submission ||
    typeof submission.storage_path !== "string" ||
    !submission.storage_path
  ) {
    return noStoreJson({ ok: false, error: "File proof not found." }, 404);
  }

  const { data: sessionRow, error: sessionErr } = await adminClient
    .from("work_sessions")
    .select("id, user_id, department_slug, event_slug")
    .eq("id", submission.session_id)
    .maybeSingle();

  if (sessionErr || !sessionRow) {
    return noStoreJson({ ok: false, error: "Parent session not found." }, 404);
  }

  const isOwner = String(submission.user_id) === member.sub;
  const isCoordinator =
    member.role === "senior_admin" || member.role === "admin";
  const isScopedTeamHead =
    member.role === "team_head" &&
    ((typeof sessionRow.department_slug === "string" &&
      member.departmentSlugs.includes(sessionRow.department_slug)) ||
      (typeof sessionRow.event_slug === "string" &&
        member.eventSlugs.includes(sessionRow.event_slug)));

  if (!isOwner && !isCoordinator && !isScopedTeamHead) {
    return noStoreJson({ ok: false, error: "Forbidden." }, 403);
  }

  const { data: fileBlob, error: downloadErr } = await adminClient.storage
    .from(WORK_PROOFS_BUCKET)
    .download(submission.storage_path);

  if (downloadErr || !fileBlob) {
    console.error("[workspace-download] storage download failed", {
      message: downloadErr?.message ?? "missing blob",
    });
    return noStoreJson(
      { ok: false, error: "Could not download file from storage." },
      502
    );
  }

  const arrayBuffer = await fileBlob.arrayBuffer();
  const contentType =
    typeof submission.mime_type === "string" && submission.mime_type
      ? submission.mime_type
      : "application/octet-stream";

  return new NextResponse(arrayBuffer, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": buildContentDisposition(String(submission.file_name)),
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
