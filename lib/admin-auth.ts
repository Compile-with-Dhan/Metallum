import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE_NAME = "metallum_admin_session";
const SESSION_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 7;

export type SiteMode = "coming-soon" | "live";

export function getSiteMode(): SiteMode {
  return process.env.SITE_MODE === "live" ? "live" : "coming-soon";
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function safeEqual(a: string, b: string): boolean {
  return timingSafeEqual(sha256(a), sha256(b));
}

export function verifyAdminCredentials(id: string, password: string): boolean {
  const expectedId = process.env.ADMIN_ID ?? "";
  const expectedPassword = process.env.ADMIN_PASSWORD ?? "";

  if (!expectedId || !expectedPassword) {
    return false;
  }

  return safeEqual(id, expectedId) && safeEqual(password, expectedPassword);
}

function signTimestamp(timestamp: string, secret: string): string {
  return createHmac("sha256", secret).update(timestamp, "utf8").digest("hex");
}

export function createAdminSessionToken(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET ?? "";
  if (secret.length < 16) {
    return null;
  }

  const timestamp = String(Date.now());
  const signature = signTimestamp(timestamp, secret);
  return `${timestamp}.${signature}`;
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token) {
    return false;
  }

  const secret = process.env.ADMIN_SESSION_SECRET ?? "";
  if (secret.length < 16) {
    return false;
  }

  const dotIndex = token.indexOf(".");
  if (dotIndex <= 0) {
    return false;
  }

  const timestamp = token.slice(0, dotIndex);
  const providedSig = token.slice(dotIndex + 1);
  if (!/^\d+$/.test(timestamp) || !providedSig) {
    return false;
  }

  const issuedAt = Number(timestamp);
  if (!Number.isFinite(issuedAt) || Date.now() - issuedAt > SESSION_MAX_AGE_MS) {
    return false;
  }

  const expectedSig = signTimestamp(timestamp, secret);
  return safeEqual(providedSig, expectedSig);
}
