import { cache } from "react";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseConfig } from "./config";

export interface AuthenticatedUser {
  id: string;
  email: string | null;
  emailVerified: boolean;
  fullName: string | null;
}

export async function createClient() {
  const config = getSupabaseConfig();
  if (!config) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
        }
      },
    },
  });
}

export const getAuthenticatedUser = cache(
  async (): Promise<AuthenticatedUser | null> => {
    const config = getSupabaseConfig();
    if (!config) {
      return null;
    }

    const cookieStore = await cookies();
    const hasSupabaseAuthCookie = cookieStore
      .getAll()
      .some((cookie) => cookie.name.startsWith("sb-"));

    if (!hasSupabaseAuthCookie) {
      return null;
    }

    const supabase = createServerClient(config.url, config.publishableKey, {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
          }
        },
      },
    });

    const { data, error } = await supabase.auth.getClaims();
    if (error || !data?.claims?.sub) {
      return null;
    }

    const claims = data.claims as Record<string, unknown>;
    if (claims.is_anonymous === true) {
      return null;
    }

    const email =
      typeof claims.email === "string"
        ? claims.email.trim().toLowerCase()
        : null;

    const userMetadata =
      claims.user_metadata && typeof claims.user_metadata === "object"
        ? (claims.user_metadata as Record<string, unknown>)
        : null;

    const emailVerified =
      claims.email_verified === true || userMetadata?.email_verified === true;

    const rawName = userMetadata?.full_name ?? userMetadata?.name;
    const fullName =
      typeof rawName === "string" && rawName.trim().length > 0
        ? rawName.trim()
        : null;

    return {
      id: String(claims.sub),
      email,
      emailVerified,
      fullName,
    };
  }
);
