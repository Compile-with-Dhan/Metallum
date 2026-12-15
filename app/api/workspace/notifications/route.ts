import { NextResponse } from "next/server";
import { getWorkspaceSession } from "@/lib/admin-session";
import { loadNotificationsForMember } from "@/lib/notifications";

export async function GET() {
  const member = await getWorkspaceSession();
  if (!member) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const data = await loadNotificationsForMember(member.email, 25);
  return NextResponse.json(
    {
      ok: true,
      unreadCount: data.unreadCount,
      items: data.items,
    },
    {
      headers: { "Cache-Control": "no-store" },
    },
  );
}
