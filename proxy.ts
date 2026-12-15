import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from "@/lib/admin-auth";
import { getSupabaseConfig } from "@/lib/supabase/config";

function normalizePath(pathname: string): string {
  if (pathname.length <= 1) {
    return "/";
  }
  return pathname.replace(/\/+$/, "") || "/";
}

function isNoIndexPath(pathname: string): boolean {
  return (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/admin-login" ||
    pathname === "/lab" ||
    pathname.startsWith("/lab/") ||
    pathname === "/profile" ||
    pathname.startsWith("/profile/") ||
    pathname === "/workspace" ||
    pathname.startsWith("/workspace/") ||
    pathname === "/api/admin" ||
    pathname.startsWith("/api/admin/") ||
    pathname === "/api/workspace" ||
    pathname.startsWith("/api/workspace/")
  );
}

export async function proxy(request: NextRequest) {
  const normalizedPath = normalizePath(request.nextUrl.pathname);

  if (normalizedPath === "/" && request.nextUrl.searchParams.has("code")) {
    const callbackUrl = new URL("/auth/callback", request.url);
    callbackUrl.search = request.nextUrl.search;
    return NextResponse.redirect(callbackUrl);
  }

  if (
    normalizedPath === "/api/admin" ||
    normalizedPath.startsWith("/api/admin/")
  ) {
    const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    if (!verifyAdminSessionToken(token)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        {
          status: 401,
          headers: {
            "X-Robots-Tag": "noindex, nofollow",
            "Cache-Control": "no-store",
          },
        }
      );
    }
  }

  let response = NextResponse.next({ request });
  const config = getSupabaseConfig();
  let hasClaims = false;

  const hasSupabaseAuthCookie = request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-"));

  if (config && hasSupabaseAuthCookie) {
    const supabase = createServerClient(config.url, config.publishableKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headersToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
          Object.entries(headersToSet).forEach(([key, value]) =>
            response.headers.set(key, value)
          );
        },
      },
    });

    const { data, error } = await supabase.auth.getClaims();
    hasClaims = !error && Boolean(data?.claims?.sub);
  }

  if (
    config &&
    !hasClaims &&
    (normalizedPath === "/profile" ||
      normalizedPath.startsWith("/profile/") ||
      normalizedPath === "/workspace" ||
      normalizedPath.startsWith("/workspace/"))
  ) {
    const redirectResponse = NextResponse.redirect(
      new URL("/?auth=required", request.url)
    );
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
    return redirectResponse;
  }

  if (isNoIndexPath(normalizedPath)) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:glb|mp4|webp|svg|png|jpg|jpeg|gif|ico)$).*)",
  ],
};
