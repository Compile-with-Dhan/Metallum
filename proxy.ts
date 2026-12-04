import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  getSiteMode,
  verifyAdminSessionToken,
} from "@/lib/admin-auth";

const PUBLIC_COMING_SOON_PATHS = new Set(["/", "/privacy", "/admin-login"]);

export function proxy(request: NextRequest) {
  if (getSiteMode() === "live") {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;
  if (PUBLIC_COMING_SOON_PATHS.has(pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (verifyAdminSessionToken(token)) {
    return NextResponse.next();
  }

  return NextResponse.redirect(new URL("/", request.url));
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
