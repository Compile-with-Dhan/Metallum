import { NextResponse } from "next/server";
import { getWorkspaceSession } from "@/lib/admin-session";
import { loadNotificationsForMember } from "@/lib/notifications";
import { checkRateLimit } from "@/lib/rate-limit";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isValidUuid } from "@/lib/validation";

export async function POST(request: Request) {
  const member = await getWorkspaceSession();
  if (!member) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const allowed = await checkRateLimit("workspace-notif-read", member.sub, 60, 300);
  if (!allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait before trying again." },
      { status: 429, headers: { "Cache-Control": "no-store" } },
    );
  }

  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const payload = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const markAll = payload.markAll === true;
  const id = typeof payload.id === "string" ? payload.id.trim() : "";

  if (!markAll && !isValidUuid(id)) {
    return NextResponse.json(
      { ok: false, error: "Invalid notification identifier." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const admin = createAdminSupabaseClient();
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: "Notification service unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  if (markAll) {
    const { error } = await admin
      .from("notifications")
      .update({ is_read: true })
      .eq("recipient_email", member.email)
      .eq("is_read", false);

    if (error && error.code !== "PGRST205" && error.code !== "42P01") {
      return NextResponse.json(
        { ok: false, error: "Unable to mark notifications as read." },
        { status: 500, headers: { "Cache-Control": "no-store" } },
      );
    }
  } else {
    const { error } = await admin
      .from("notifications")
      .update({ is_read: true })
      .eq("id", id)
      .eq("recipient_email", member.email);

    if (error && error.code !== "PGRST205" && error.code !== "42P01") {
      return NextResponse.json(
        { ok: false, error: "Unable to update notification status." },
        { status: 500, headers: { "Cache-Control": "no-store" } },
      );
    }
  }

  const updated = await loadNotificationsForMember(member.email, 25);
  return NextResponse.json(
    {
      ok: true,
      unreadCount: updated.unreadCount,
      items: updated.items,
    },
    {
      headers: { "Cache-Control": "no-store" },
    },
  );
}
