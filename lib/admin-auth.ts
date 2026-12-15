import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { AdminPanelRole, TeamRole } from "@/lib/admin-types";
import { createAdminSupabaseClient } from "@/lib/supabase/admin-client";

export const ADMIN_COOKIE_NAME = "metallum_admin_session";
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 8;
const ADMIN_SESSION_TTL_MS = ADMIN_SESSION_TTL_SECONDS * 1000;

export interface AdminSessionPayload {
  sub: string;
  email: string;
  iat: number;
  exp: number;
}

export interface TeamAccessResolution {
  allowed: boolean;
  role: TeamRole | null;
  isEnvOwner: boolean;
  departmentSlugs: string[];
  eventSlugs: string[];
}

export interface AdminAccessResolution {
  allowed: boolean;
  role: AdminPanelRole | null;
  isEnvOwner: boolean;
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function safeEqual(a: string, b: string): boolean {
  return timingSafeEqual(sha256(a), sha256(b));
}

export function getAllowedAdminEmails(): Set<string> {
  const raw = process.env.ADMIN_EMAILS ?? "";
  return new Set(
    raw
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter((item) => item.length > 0 && item.includes("@"))
  );
}

export function isEnvSeniorAdmin(email: string | null | undefined): boolean {
  if (!email) {
    return false;
  }
  const normalized = email.trim().toLowerCase();
  if (!normalized) {
    return false;
  }
  return getAllowedAdminEmails().has(normalized);
}

function isTeamRole(raw: unknown): raw is TeamRole {
  return (
    raw === "senior_admin" ||
    raw === "admin" ||
    raw === "team_head" ||
    raw === "team_member"
  );
}

function normalizeSlugArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

export async function resolveTeamAccess(
  email: string | null | undefined,
  emailVerified = true
): Promise<TeamAccessResolution> {
  const denied: TeamAccessResolution = {
    allowed: false,
    role: null,
    isEnvOwner: false,
    departmentSlugs: [],
    eventSlugs: [],
  };

  if (!emailVerified || !email) {
    return denied;
  }

  const normalized = email.trim().toLowerCase();
  if (!normalized || !normalized.includes("@")) {
    return denied;
  }

  if (isEnvSeniorAdmin(normalized)) {
    return {
      allowed: true,
      role: "senior_admin",
      isEnvOwner: true,
      departmentSlugs: [],
      eventSlugs: [],
    };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return denied;
  }

  try {
    const { data, error } = await adminClient
      .from("admin_access")
      .select("role, is_active, department_slugs, event_slugs")
      .eq("email", normalized)
      .eq("is_active", true)
      .maybeSingle();

    if (error || !data || !data.is_active) {
      return denied;
    }

    if (!isTeamRole(data.role)) {
      return denied;
    }

    return {
      allowed: true,
      role: data.role,
      isEnvOwner: false,
      departmentSlugs: normalizeSlugArray(data.department_slugs),
      eventSlugs: normalizeSlugArray(data.event_slugs),
    };
  } catch {
    return denied;
  }
}

export async function resolveAdminAccess(
  email: string | null | undefined,
  emailVerified = true
): Promise<AdminAccessResolution> {
  const teamAccess = await resolveTeamAccess(email, emailVerified);
  if (
    !teamAccess.allowed ||
    (teamAccess.role !== "senior_admin" && teamAccess.role !== "admin")
  ) {
    return { allowed: false, role: null, isEnvOwner: false };
  }

  return {
    allowed: true,
    role: teamAccess.role,
    isEnvOwner: teamAccess.isEnvOwner,
  };
}

export function verifyAdminPasscode(passcode: string): boolean {
  const expected = process.env.ADMIN_PASSCODE ?? "";
  if (!expected || !passcode) {
    return false;
  }
  return safeEqual(passcode, expected);
}

function signEncodedPayload(encodedPayload: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(encodedPayload, "utf8")
    .digest("base64url");
}

export function createAdminSessionToken(identity: {
  sub: string;
  email: string;
}): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET ?? "";
  if (secret.length < 16) {
    return null;
  }

  const normalizedEmail = identity.email.trim().toLowerCase();
  if (!identity.sub || !normalizedEmail) {
    return null;
  }

  const iat = Date.now();
  const payload: AdminSessionPayload = {
    sub: identity.sub,
    email: normalizedEmail,
    iat,
    exp: iat + ADMIN_SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = signEncodedPayload(encodedPayload, secret);
  return `${encodedPayload}.${signature}`;
}

export function parseAndVerifyAdminSessionToken(
  token: string | undefined
): AdminSessionPayload | null {
  if (!token) {
    return null;
  }

  const secret = process.env.ADMIN_SESSION_SECRET ?? "";
  if (secret.length < 16) {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }

  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) {
    return null;
  }

  const expectedSig = signEncodedPayload(encodedPayload, secret);
  if (!safeEqual(providedSig, expectedSig)) {
    return null;
  }

  try {
    const rawJson = Buffer.from(encodedPayload, "base64url").toString("utf8");
    const parsed: unknown = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== "object") {
      return null;
    }

    const record = parsed as Record<string, unknown>;
    if (
      typeof record.sub !== "string" ||
      !record.sub ||
      typeof record.email !== "string" ||
      !record.email ||
      typeof record.iat !== "number" ||
      typeof record.exp !== "number" ||
      !Number.isFinite(record.iat) ||
      !Number.isFinite(record.exp) ||
      record.exp <= record.iat
    ) {
      return null;
    }

    const now = Date.now();
    if (now > record.exp || record.iat > now + 60_000) {
      return null;
    }

    return {
      sub: record.sub,
      email: record.email.trim().toLowerCase(),
      iat: record.iat,
      exp: record.exp,
    };
  } catch {
    return null;
  }
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  return parseAndVerifyAdminSessionToken(token) !== null;
}

export function sanitizeAdminNextPath(raw: unknown): "/admin" | "/lab" {
  if (raw === "/lab") {
    return "/lab";
  }
  return "/admin";
}
