import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_COOKIE_NAME,
  isEmailAllowlisted,
  parseAndVerifyAdminSessionToken,
  safeEqual,
  type AdminSessionPayload,
} from "@/lib/admin-auth";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const cookiePayload = parseAndVerifyAdminSessionToken(token);
  if (!cookiePayload) {
    return null;
  }

  const authUser = await getAuthenticatedUser();
  if (!authUser || !authUser.email) {
    return null;
  }

  if (!isEmailAllowlisted(authUser.email, authUser.emailVerified)) {
    return null;
  }

  if (
    !safeEqual(authUser.id, cookiePayload.sub) ||
    !safeEqual(authUser.email.toLowerCase(), cookiePayload.email.toLowerCase())
  ) {
    return null;
  }

  return cookiePayload;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  return (await getAdminSession()) !== null;
}

export async function requireAdminSession(options: {
  redirectOnUnauthenticated: false;
  nextPath?: string;
}): Promise<AdminSessionPayload | null>;
export async function requireAdminSession(options?: {
  redirectOnUnauthenticated?: true;
  nextPath?: string;
}): Promise<AdminSessionPayload>;
export async function requireAdminSession(options?: {
  redirectOnUnauthenticated?: boolean;
  nextPath?: string;
}): Promise<AdminSessionPayload | null> {
  const session = await getAdminSession();
  if (!session) {
    if (options?.redirectOnUnauthenticated === false) {
      return null;
    }
    const target =
      options?.nextPath === "/lab"
        ? "/admin-login?next=%2Flab"
        : "/admin-login";
    redirect(target);
  }
  return session;
}
