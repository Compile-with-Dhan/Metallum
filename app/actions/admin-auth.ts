"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  verifyAdminCredentials,
} from "@/lib/admin-auth";

export interface AdminLoginState {
  message: string | null;
}

export async function adminSignIn(
  _prevState: AdminLoginState,
  formData: FormData
): Promise<AdminLoginState> {
  const rawId = formData.get("adminId");
  const rawPassword = formData.get("password");

  const adminId = typeof rawId === "string" ? rawId.trim() : "";
  const password = typeof rawPassword === "string" ? rawPassword : "";

  if (!adminId || !password) {
    return { message: "Enter both Admin ID and password." };
  }

  if (!verifyAdminCredentials(adminId, password)) {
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

  redirect("/");
}

export async function adminSignOut(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  redirect("/");
}
