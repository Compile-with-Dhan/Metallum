"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  verifyAdminCredentials,
} from "@/lib/admin-auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export interface AdminLoginState {
  message: string | null;
}

export async function adminSignIn(
  _prevState: AdminLoginState,
  formData: FormData
): Promise<AdminLoginState> {
  const clientIp = await getClientIp();
  const allowed = await checkRateLimit("admin-login", clientIp, 5, 900);
  if (!allowed) {
    return {
      message: "Too many login attempts. Please wait 15 minutes and try again.",
    };
  }

  const rawId = formData.get("adminId");
  const rawPassword = formData.get("password");
  const rawRedirect = formData.get("redirectTo");

  const adminId = typeof rawId === "string" ? rawId.trim() : "";
  const password = typeof rawPassword === "string" ? rawPassword : "";
  const targetPath = rawRedirect === "/lab" ? "/lab" : "/";

  if (!adminId || !password) {
    return { message: "Enter both Admin ID and password." };
  }

  if (!verifyAdminCredentials(adminId, password)) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return { message: "Invalid credentials." };
  }

  const token = createAdminSessionToken();
  if (!token) {
    return { message: "Admin login is not configured." };
  }

  const headerList = await headers();
  const proto = headerList.get("x-forwarded-proto");
  const host = headerList.get("host") ?? "";
  const isHttps =
    proto === "https" ||
    (!host.startsWith("localhost") &&
      !host.startsWith("127.0.0.1") &&
      process.env.NODE_ENV === "production");

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  redirect(targetPath);
}

export async function adminSignOut(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  redirect("/");
}

export async function adminSignOutLab(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  redirect("/lab");
}
