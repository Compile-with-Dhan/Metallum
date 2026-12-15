import { NextResponse } from "next/server";
import { getWorkspaceSession } from "@/lib/admin-session";
import { checkRateLimit } from "@/lib/rate-limit";
import { createAdminSupabaseClient } from "@/lib/supabase/admin-client";

export async function POST() {
  const member = await getWorkspaceSession();
  if (!member) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      {
        status: 401,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const allowed = await checkRateLimit("workspace-heartbeat", member.sub, 20, 300);
  if (!allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many heartbeats" },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const nowIso = new Date().toISOString();
  const adminClient = createAdminSupabaseClient();

  if (adminClient) {
    const { data: updated } = await adminClient
      .from("profiles")
      .update({ last_seen_at: nowIso })
      .eq("id", member.sub)
      .select("id")
      .maybeSingle();

    if (!updated) {
      await adminClient.from("profiles").upsert(
        {
          id: member.sub,
          email: member.email,
          full_name: member.fullName,
          last_seen_at: nowIso,
        },
        { onConflict: "id" }
      );
    }
  }

  return NextResponse.json(
    { ok: true, serverNowIso: nowIso },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
