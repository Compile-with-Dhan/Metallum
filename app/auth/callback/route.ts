import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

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
  const nextPath = sanitizeNextPath(searchParams.get("next"));
  const baseUrl = getRedirectBase(request, origin);

  if (code) {
    const supabase = await createClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        return NextResponse.redirect(`${baseUrl}${nextPath}`);
      }
    }
  }

  return NextResponse.redirect(`${baseUrl}/?authError=1`);
}
