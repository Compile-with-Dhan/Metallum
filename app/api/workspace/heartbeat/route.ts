import { NextResponse } from "next/server";
import { getWorkspaceSession } from "@/lib/admin-session";
import { checkRateLimit } from "@/lib/rate-limit";
import { touchMemberLastSeen } from "@/lib/workspace";

const HEARTBEAT_HEADERS = {
  "Cache-Control": "private, no-store",
};

export async function POST() {
  const member = await getWorkspaceSession();
  if (!member) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      {
        status: 401,
        headers: HEARTBEAT_HEADERS,
      }
    );
  }

  const allowed = await checkRateLimit("workspace-heartbeat", member.sub, 30, 300);
  if (!allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many heartbeats" },
      {
        status: 429,
        headers: HEARTBEAT_HEADERS,
      }
    );
  }

  try {
    const serverNowIso = await touchMemberLastSeen(
      member.sub,
      member.email,
      member.fullName,
      { throwOnError: true }
    );

    return NextResponse.json(
      { ok: true, serverNowIso },
      {
        status: 200,
        headers: HEARTBEAT_HEADERS,
      }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Presence update failed" },
      {
        status: 500,
        headers: HEARTBEAT_HEADERS,
      }
    );
  }
}
