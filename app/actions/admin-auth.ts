"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_TTL_SECONDS,
  createAdminSessionToken,
  resolveAdminAccess,
  sanitizeAdminNextPath,
  verifyAdminPasscode,
} from "@/lib/admin-auth";
import { getAdminSession } from "@/lib/admin-session";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { writeAdminAuditLog } from "@/lib/supabase/admin";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export interface AdminLoginState {
  message: string | null;
}

export async function adminSignIn(
  _prevState: AdminLoginState,
  formData: FormData
): Promise<AdminLoginState> {
  const authUser = await getAuthenticatedUser();
  const access = authUser?.email
    ? await resolveAdminAccess(authUser.email, authUser.emailVerified)
    : { allowed: false, role: null };

  if (!authUser || !authUser.email || !access.allowed) {
    return { message: "Access denied." };
  }

  const clientIp = await getClientIp();
  const normalizedEmail = authUser.email.toLowerCase();
  const rateKey = `${normalizedEmail}:${clientIp}`;
  const [allowedIpEmail, allowedEmail] = await Promise.all([
    checkRateLimit("admin-passcode", rateKey, 5, 900),
    checkRateLimit("admin-passcode-email", normalizedEmail, 10, 900),
  ]);
  if (!allowedIpEmail || !allowedEmail) {
    return {
      message: "Too many attempts. Try again later.",
    };
  }

  const rawPasscode = formData.get("passcode");
  const rawRedirect = formData.get("redirectTo");

  const passcode = typeof rawPasscode === "string" ? rawPasscode : "";
  const targetPath = sanitizeAdminNextPath(rawRedirect);

  if (!passcode) {
    return { message: "Enter the admin passcode." };
  }

  if (passcode.length > 256 || !verifyAdminPasscode(passcode)) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return { message: "Invalid passcode." };
  }

  const token = createAdminSessionToken({
    sub: authUser.id,
    email: authUser.email,
  });

  if (!token) {
    return { message: "Admin authentication is not configured." };
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_TTL_SECONDS,
  });

  await writeAdminAuditLog(authUser.email, "admin_login", targetPath);

  redirect(targetPath);
}

export async function adminSignOut(): Promise<void> {
  const session = await getAdminSession();
  if (session) {
    await writeAdminAuditLog(session.email, "admin_logout", "/admin");
  }
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  redirect("/admin-login");
}

export async function adminSignOutLab(): Promise<void> {
  const session = await getAdminSession();
  if (session) {
    await writeAdminAuditLog(session.email, "admin_logout", "/lab");
  }
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  redirect("/admin-login?next=%2Flab");
}
