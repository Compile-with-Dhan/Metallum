import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/supabase/config";

export function assertServerOnly(): void {
  if (typeof window !== "undefined") {
    throw new Error("Server-only module accessed from client");
  }
}

export function getSupabaseProjectHost(): string | null {
  assertServerOnly();
  const rawUrl =
    getSupabaseConfig()?.url ?? process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!rawUrl) {
    return null;
  }
  try {
    return new URL(rawUrl).host;
  } catch {
    return null;
  }
}

export function createAdminSupabaseClient(): SupabaseClient | null {
  assertServerOnly();
  const url =
    getSupabaseConfig()?.url ??
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, "") ??
    "";
  const secretKey =
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    "";

  if (!url || !secretKey) {
    return null;
  }

  return createClient(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
