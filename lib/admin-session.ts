import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_COOKIE_NAME,
  parseAndVerifyAdminSessionToken,
  resolveAdminAccess,
  safeEqual,
} from "@/lib/admin-auth";
import type { AdminRole } from "@/lib/admin-types";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export interface ResolvedAdminSession {
  email: string;
  sub: string;
  role: AdminRole;
  iat: number;
  exp: number;
}

export async function getAdminSession(): Promise<ResolvedAdminSession | null> {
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

  if (
    !safeEqual(authUser.id, cookiePayload.sub) ||
    !safeEqual(authUser.email.toLowerCase(), cookiePayload.email.toLowerCase())
  ) {
    return null;
  }

  const access = await resolveAdminAccess(
    authUser.email,
    authUser.emailVerified
  );
  if (!access.allowed || !access.role) {
    return null;
  }

  return {
    email: authUser.email.toLowerCase(),
    sub: authUser.id,
    role: access.role,
    iat: cookiePayload.iat,
    exp: cookiePayload.exp,
  };
}

export async function isAdminAuthenticated(): Promise<boolean> {
  return (await getAdminSession()) !== null;
}

export async function requireAdminSession(options: {
  redirectOnUnauthenticated: false;
  nextPath?: string;
}): Promise<ResolvedAdminSession | null>;
export async function requireAdminSession(options?: {
  redirectOnUnauthenticated?: true;
  nextPath?: string;
}): Promise<ResolvedAdminSession>;
export async function requireAdminSession(options?: {
  redirectOnUnauthenticated?: boolean;
  nextPath?: string;
}): Promise<ResolvedAdminSession | null> {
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

export async function requireOwnerSession(): Promise<ResolvedAdminSession> {
  const session = await requireAdminSession();
  if (session.role !== "owner") {
    throw new Error("Forbidden: owner role required");
  }
  return session;
}
