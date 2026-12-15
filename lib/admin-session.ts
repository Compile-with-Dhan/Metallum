import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_COOKIE_NAME,
  parseAndVerifyAdminSessionToken,
  resolveAdminAccess,
  resolveTeamAccess,
  safeEqual,
} from "@/lib/admin-auth";
import type { AdminPanelRole, TeamRole } from "@/lib/admin-types";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export interface ResolvedAdminSession {
  email: string;
  sub: string;
  role: AdminPanelRole;
  isEnvOwner: boolean;
  iat: number;
  exp: number;
}

export interface ResolvedWorkspaceSession {
  email: string;
  sub: string;
  fullName: string | null;
  role: TeamRole;
  isEnvOwner: boolean;
  departmentSlugs: string[];
  eventSlugs: string[];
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
    isEnvOwner: access.isEnvOwner,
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

export async function requireSeniorAdminSession(): Promise<ResolvedAdminSession> {
  const session = await requireAdminSession();
  if (session.role !== "senior_admin") {
    throw new Error("Forbidden: senior_admin role required");
  }
  return session;
}

export async function getWorkspaceSession(): Promise<ResolvedWorkspaceSession | null> {
  const authUser = await getAuthenticatedUser();
  if (!authUser || !authUser.email) {
    return null;
  }

  const access = await resolveTeamAccess(
    authUser.email,
    authUser.emailVerified
  );
  if (!access.allowed || !access.role) {
    return null;
  }

  return {
    email: authUser.email.toLowerCase(),
    sub: authUser.id,
    fullName: authUser.fullName,
    role: access.role,
    isEnvOwner: access.isEnvOwner,
    departmentSlugs: access.departmentSlugs,
    eventSlugs: access.eventSlugs,
  };
}

export async function requireWorkspaceSession(options: {
  redirectOnUnauthenticated: false;
}): Promise<ResolvedWorkspaceSession | null>;
export async function requireWorkspaceSession(options?: {
  redirectOnUnauthenticated?: true;
}): Promise<ResolvedWorkspaceSession>;
export async function requireWorkspaceSession(options?: {
  redirectOnUnauthenticated?: boolean;
}): Promise<ResolvedWorkspaceSession | null> {
  const session = await getWorkspaceSession();
  if (!session) {
    if (options?.redirectOnUnauthenticated === false) {
      return null;
    }
    redirect("/?auth=required");
  }
  return session;
}
