import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getWorkspaceSession } from "@/lib/admin-session";
import {
  inspectAndValidateUpload,
  MAX_FILES_PER_SESSION,
  MAX_WORK_FILE_BYTES,
  WORK_PROOFS_BUCKET,
} from "@/lib/file-security";
import { checkRateLimit } from "@/lib/rate-limit";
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

export async function POST(request: Request) {
  const member = await getWorkspaceSession();
  if (!member) {
    return noStoreJson({ ok: false, error: "Unauthorized" }, 401);
  }

  const allowed = await checkRateLimit("workspace-upload", member.sub, 15, 300);
  if (!allowed) {
    return noStoreJson(
      { ok: false, error: "Too many uploads. Please wait a moment." },
      429
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return noStoreJson({ ok: false, error: "Invalid multipart form data." }, 400);
  }

  const rawSessionId = formData.get("sessionId");
  const sessionId = typeof rawSessionId === "string" ? rawSessionId.trim() : "";
  if (!isValidUuid(sessionId)) {
    return noStoreJson({ ok: false, error: "Invalid work session ID." }, 400);
  }

  const rawFile = formData.get("file");
  if (!(rawFile instanceof File)) {
    return noStoreJson({ ok: false, error: "Select a file to upload." }, 400);
  }

  if (rawFile.size > MAX_WORK_FILE_BYTES) {
    return noStoreJson(
      { ok: false, error: "File exceeds the 4 MB maximum size." },
      413
    );
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return noStoreJson(
      { ok: false, error: "Storage service is not configured." },
      503
    );
  }

  const { data: sessionRow, error: sessionErr } = await adminClient
    .from("work_sessions")
    .select("id, user_id, task_id, status")
    .eq("id", sessionId)
    .maybeSingle();

  if (sessionErr || !sessionRow) {
    return noStoreJson({ ok: false, error: "Work session not found." }, 404);
  }

  if (String(sessionRow.user_id) !== member.sub) {
    return noStoreJson({ ok: false, error: "Forbidden." }, 403);
  }

  if (sessionRow.status !== "active" && sessionRow.status !== "on_break") {
    return noStoreJson(
      { ok: false, error: "Cannot attach files to a closed session." },
      403
    );
  }

  const { count: fileCount, error: countErr } = await adminClient
    .from("work_submissions")
    .select("id", { count: "exact", head: true })
    .eq("session_id", sessionId)
    .eq("kind", "file");

  if (countErr) {
    return noStoreJson(
      { ok: false, error: "Could not verify attached files count." },
      500
    );
  }

  if ((fileCount ?? 0) >= MAX_FILES_PER_SESSION) {
    return noStoreJson(
      { ok: false, error: "Maximum 3 files allowed per work session." },
      400
    );
  }

  const arrayBuf = await rawFile.arrayBuffer();
  const buffer = Buffer.from(arrayBuf);
  const inspection = inspectAndValidateUpload(rawFile.name, buffer);

  if (!inspection.ok) {
    return noStoreJson({ ok: false, error: inspection.error }, 400);
  }

  const storagePath = `${member.sub}/${sessionId}/${randomUUID()}.${inspection.canonicalExt}`;
  const { error: uploadErr } = await adminClient.storage
    .from(WORK_PROOFS_BUCKET)
    .upload(storagePath, buffer, {
      contentType: inspection.canonicalMime,
      upsert: false,
    });

  if (uploadErr) {
    console.error("[workspace-upload] storage upload failed", {
      message: uploadErr.message,
    });
    return noStoreJson(
      {
        ok: false,
        error:
          "Storage bucket 'work-proofs' is not ready. Ask a Senior Admin to check System Health.",
      },
      503
    );
  }

  const { data: inserted, error: insertErr } = await adminClient
    .from("work_submissions")
    .insert({
      session_id: sessionId,
      task_id: sessionRow.task_id ?? null,
      user_id: member.sub,
      kind: "file",
      file_name: inspection.safeDisplayName,
      storage_path: storagePath,
      mime_type: inspection.canonicalMime,
      file_size_bytes: inspection.sizeBytes,
      sha256_hash: inspection.sha256,
    })
    .select("id, kind, file_name, external_url, file_size_bytes, mime_type, created_at")
    .single();

  if (insertErr || !inserted) {
    await adminClient.storage.from(WORK_PROOFS_BUCKET).remove([storagePath]);
    console.error("[workspace-upload] db insert failed", {
      code: insertErr?.code ?? null,
      message: insertErr?.message ?? "unknown",
    });
    return noStoreJson(
      { ok: false, error: "Could not record file submission." },
      500
    );
  }

  return noStoreJson(
    {
      ok: true,
      submission: {
        id: String(inserted.id),
        kind: "file" as const,
        file_name: String(inserted.file_name),
        external_url: null,
        file_size_bytes:
          typeof inserted.file_size_bytes === "number"
            ? inserted.file_size_bytes
            : inspection.sizeBytes,
        mime_type:
          typeof inserted.mime_type === "string"
            ? inserted.mime_type
            : inspection.canonicalMime,
        created_at: String(inserted.created_at),
      },
    },
    201
  );
}
