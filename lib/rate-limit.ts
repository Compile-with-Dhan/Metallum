import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

interface Bucket {
  count: number;
  resetAt: number;
}

const memoryBuckets = new Map<string, Bucket>();

function checkMemoryRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): boolean {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;

  if (memoryBuckets.size > 500) {
    for (const [k, v] of memoryBuckets.entries()) {
      if (v.resetAt <= now) {
        memoryBuckets.delete(k);
      }
    }
  }

  const existing = memoryBuckets.get(key);
  if (!existing || existing.resetAt <= now) {
    memoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  existing.count += 1;
  return existing.count <= limit;
}

function hashRateKey(rawKey: string): string {
  const secret = process.env.ADMIN_SESSION_SECRET || "metallum-rate-fallback";
  return createHmac("sha256", secret).update(rawKey, "utf8").digest("hex");
}

export async function getClientIp(): Promise<string> {
  const headerList = await headers();
  const realIp = headerList.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp;
  }
  const vercelForwarded = headerList.get("x-vercel-forwarded-for");
  if (vercelForwarded) {
    const first = vercelForwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const forwarded = headerList.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return "unknown";
}

export async function checkRateLimit(
  scope: string,
  identifier: string,
  limit: number,
  windowSeconds: number
): Promise<boolean> {
  const key = hashRateKey(`${scope}:${identifier}`);

  try {
    const adminClient = createAdminSupabaseClient();
    if (adminClient) {
      const { data, error } = await adminClient.rpc("check_rate_limit", {
        p_key: key,
        p_limit: limit,
        p_window_seconds: windowSeconds,
      });

      if (!error && typeof data === "boolean") {
        return data;
      }
    }
  } catch {
  }

  return checkMemoryRateLimit(key, limit, windowSeconds);
}
