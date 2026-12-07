import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  getSiteMode,
  verifyAdminSessionToken,
} from "@/lib/admin-auth";
import { updateSession } from "@/lib/supabase/proxy";

const PUBLIC_COMING_SOON_PATHS = new Set([
  "/",
  "/lab",
  "/privacy",
  "/admin-login",
  "/auth/callback",
  "/icon",
  "/opengraph-image",
  "/robots.txt",
  "/sitemap.xml",
]);

function normalizePath(pathname: string): string {
  if (pathname.length <= 1) {
    return "/";
  }
  return pathname.replace(/\/+$/, "") || "/";
}

export async function proxy(request: NextRequest) {
  const normalizedPath = normalizePath(request.nextUrl.pathname);

  if (normalizedPath === "/" && request.nextUrl.searchParams.has("code")) {
    const callbackUrl = new URL("/auth/callback", request.url);
    callbackUrl.search = request.nextUrl.search;
    return NextResponse.redirect(callbackUrl);
  }

  if (getSiteMode() === "coming-soon") {
    const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    const isAdmin = verifyAdminSessionToken(token);

    if (!isAdmin && !PUBLIC_COMING_SOON_PATHS.has(normalizedPath)) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
