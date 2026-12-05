import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const AUTH_NEXT_COOKIE = "metallum_auth_next";

function sanitizeNextPath(rawNext: string | null): string {
  if (!rawNext) {
    return "/";
  }
  if (
    !rawNext.startsWith("/") ||
    rawNext.startsWith("//") ||
    rawNext.includes("\\")
  ) {
    return "/";
  }
  return rawNext;
}

function getRedirectBase(request: Request, origin: string): string {
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const isLocalEnv = process.env.NODE_ENV === "development";

  if (!isLocalEnv && configuredSiteUrl) {
    try {
      const configuredUrl = new URL(configuredSiteUrl);
      const forwardedHost = request.headers.get("x-forwarded-host");
      if (forwardedHost && forwardedHost === configuredUrl.host) {
        return configuredUrl.origin;
      }
      return configuredUrl.origin;
    } catch {
    }
  }

  return origin;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const cookieStore = await cookies();
  const cookieNext = cookieStore.get(AUTH_NEXT_COOKIE)?.value ?? null;
  const nextPath = sanitizeNextPath(searchParams.get("next") ?? cookieNext);
  const baseUrl = getRedirectBase(request, origin);

  if (code) {
    const supabase = await createClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        const res = NextResponse.redirect(`${baseUrl}${nextPath}`);
        res.cookies.delete(AUTH_NEXT_COOKIE);
        return res;
      }
    }
  }

  const errRes = NextResponse.redirect(`${baseUrl}/?authError=1`);
  errRes.cookies.delete(AUTH_NEXT_COOKIE);
  return errRes;
}
