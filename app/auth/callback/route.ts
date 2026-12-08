import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const AUTH_NEXT_COOKIE = "metallum_auth_next";
const CONTROL_CHAR_REGEX = /[\u0000-\u001f\u007f]/;

function sanitizeNextPath(rawNext: string | null): string {
  if (!rawNext) {
    return "/profile";
  }

  let decoded = rawNext.trim();
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    return "/profile";
  }

  if (
    !decoded.startsWith("/") ||
    decoded.startsWith("//") ||
    decoded.includes("\\") ||
    decoded.includes("://") ||
    CONTROL_CHAR_REGEX.test(decoded)
  ) {
    return "/profile";
  }

  try {
    const parsed = new URL(decoded, "https://metallum.local");
    if (
      parsed.origin !== "https://metallum.local" ||
      !parsed.pathname.startsWith("/") ||
      parsed.pathname.startsWith("//")
    ) {
      return "/profile";
    }
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return "/profile";
  }
}

const VALID_HOST_REGEX = /^[a-z0-9.-]+(?::\d{1,5})?$/i;

function getRedirectBase(request: Request, origin: string): string {
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const isLocalEnv = process.env.NODE_ENV === "development";

  if (!isLocalEnv) {
    const rawForwardedHost = request.headers.get("x-forwarded-host")?.trim();
    const forwardedHost =
      rawForwardedHost && VALID_HOST_REGEX.test(rawForwardedHost)
        ? rawForwardedHost
        : null;

    if (configuredSiteUrl) {
      try {
        const candidate =
          configuredSiteUrl.startsWith("http://") ||
          configuredSiteUrl.startsWith("https://")
            ? configuredSiteUrl
            : `https://${configuredSiteUrl}`;
        const configuredUrl = new URL(candidate);
        if (
          forwardedHost &&
          forwardedHost.toLowerCase() === configuredUrl.host.toLowerCase()
        ) {
          return configuredUrl.origin;
        }
        if (forwardedHost) {
          return `https://${forwardedHost}`;
        }
        return configuredUrl.origin;
      } catch {
        return forwardedHost ? `https://${forwardedHost}` : origin;
      }
    }

    if (forwardedHost) {
      return `https://${forwardedHost}`;
    }
  }

  return origin;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const oauthError = searchParams.get("error");
  const cookieStore = await cookies();
  const cookieNext = cookieStore.get(AUTH_NEXT_COOKIE)?.value ?? null;
  const nextPath = sanitizeNextPath(searchParams.get("next") ?? cookieNext);
  const baseUrl = getRedirectBase(request, origin);

  if (code && !oauthError) {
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
