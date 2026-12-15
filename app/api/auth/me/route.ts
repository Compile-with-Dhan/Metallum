import { NextResponse, type NextRequest } from "next/server";
import { getWorkspaceSession } from "@/lib/admin-session";
import { loadNotificationsForMember } from "@/lib/notifications";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

const UNAUTHENTICATED_PAYLOAD = {
  signedIn: false,
  email: null,
  displayLabel: null,
  hasWorkspace: false,
  unreadNotifications: 0,
};

export async function GET(request: NextRequest) {
  const hasSupabaseCookie = request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-"));

  if (!hasSupabaseCookie) {
    return NextResponse.json(UNAUTHENTICATED_PAYLOAD, {
      headers: NO_STORE_HEADERS,
    });
  }

  const authUser = await getAuthenticatedUser();
  if (!authUser) {
    return NextResponse.json(UNAUTHENTICATED_PAYLOAD, {
      headers: NO_STORE_HEADERS,
    });
  }

  const workspaceSession = await getWorkspaceSession();
  let unreadNotifications = 0;

  if (workspaceSession) {
    try {
      const notifications = await loadNotificationsForMember(
        workspaceSession.email,
        25
      );
      unreadNotifications = notifications.unreadCount;
    } catch {
      unreadNotifications = 0;
    }
  }

  return NextResponse.json(
    {
      signedIn: true,
      email: authUser.email,
      displayLabel: authUser.fullName ?? authUser.email ?? null,
      hasWorkspace: Boolean(workspaceSession),
      unreadNotifications,
    },
    {
      headers: NO_STORE_HEADERS,
    }
  );
}
