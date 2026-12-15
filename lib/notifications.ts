import {
  assertServerOnly,
  createAdminSupabaseClient,
} from "@/lib/supabase/admin-client";
import type {
  NotificationEmailStatus,
  NotificationType,
  WorkspaceNotificationItem,
} from "@/lib/workspace-types";

export interface GmailRelayConfig {
  url: string;
  secret: string;
}

export interface RelayEmailResult {
  status: "sent" | "skipped" | "failed";
  remainingQuota?: number;
  error?: string;
}

const CONTROL_CHAR_REGEX = /[\u0000-\u001f\u007f]/;

export function getGmailRelayConfig(): GmailRelayConfig | null {
  assertServerOnly();
  const rawUrl = process.env.GMAIL_RELAY_URL?.trim() ?? "";
  const rawSecret = process.env.GMAIL_RELAY_SECRET?.trim() ?? "";

  if (!rawUrl || rawSecret.length < 16) {
    return null;
  }

  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") {
      return null;
    }
    return {
      url: parsed.toString(),
      secret: rawSecret,
    };
  } catch {
    return null;
  }
}

export function sanitizeNotificationLinkPath(rawPath: string | null | undefined): string {
  if (!rawPath) {
    return "/workspace";
  }
  const trimmed = rawPath.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    trimmed.includes("://") ||
    CONTROL_CHAR_REGEX.test(trimmed)
  ) {
    return "/workspace";
  }
  return trimmed;
}

function resolveActionUrl(actionPath?: string): string | undefined {
  if (!actionPath) {
    return undefined;
  }
  const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() ?? "";
  if (!rawSiteUrl) {
    return undefined;
  }
  try {
    const candidate =
      rawSiteUrl.startsWith("http://") || rawSiteUrl.startsWith("https://")
        ? rawSiteUrl
        : `https://${rawSiteUrl}`;
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:") {
      return undefined;
    }
    const safePath = sanitizeNotificationLinkPath(actionPath);
    return `${parsed.origin}${safePath}`;
  } catch {
    return undefined;
  }
}

function normalizeNotificationType(raw: unknown): NotificationType {
  if (
    raw === "task_assigned" ||
    raw === "submission_reviewed" ||
    raw === "role_updated"
  ) {
    return raw;
  }
  return "system";
}

function normalizeEmailStatus(raw: unknown): NotificationEmailStatus {
  if (raw === "sent" || raw === "skipped" || raw === "failed") {
    return raw;
  }
  return "pending";
}

export async function sendRelayEmail(params: {
  to: string;
  subject: string;
  heading: string;
  body: string;
  actionLabel?: string;
  actionPath?: string;
}): Promise<RelayEmailResult> {
  assertServerOnly();
  const config = getGmailRelayConfig();
  if (!config) {
    return { status: "skipped" };
  }

  const actionUrl = resolveActionUrl(params.actionPath);

  try {
    const response = await fetch(config.url, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify({
        secret: config.secret,
        to: params.to.trim().toLowerCase(),
        subject: params.subject,
        heading: params.heading,
        body: params.body,
        actionLabel: params.actionLabel,
        actionUrl,
        senderName: "Metallum 8.0 Team",
      }),
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
    });

    let parsed: { ok?: unknown; remainingQuota?: unknown; error?: unknown } | null =
      null;
    try {
      parsed = (await response.json()) as {
        ok?: unknown;
        remainingQuota?: unknown;
        error?: unknown;
      };
    } catch {
      parsed = null;
    }

    if (response.ok && parsed?.ok === true) {
      return {
        status: "sent",
        remainingQuota:
          typeof parsed.remainingQuota === "number"
            ? parsed.remainingQuota
            : undefined,
      };
    }

    const safeError =
      typeof parsed?.error === "string" && parsed.error.trim()
        ? parsed.error.trim().slice(0, 160)
        : "Relay request failed";

    console.error("[gmail-relay] dispatch failed", {
      status: response.status,
      error: safeError,
    });
    return { status: "failed", error: safeError };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Relay timeout or network error";
    console.error("[gmail-relay] dispatch failed", {
      status: 0,
      error: errorMsg.slice(0, 160),
    });
    return { status: "failed", error: "Relay request timed out or failed." };
  }
}

export async function createAndDispatchNotification(input: {
  recipientEmail: string;
  recipientUserId?: string | null;
  type: NotificationType;
  title: string;
  body: string;
  linkPath: string;
  emailSubject?: string;
  actionLabel?: string;
}): Promise<void> {
  assertServerOnly();
  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return;
  }

  const normalizedEmail = input.recipientEmail.trim().toLowerCase();
  if (!normalizedEmail || !normalizedEmail.includes("@")) {
    return;
  }

  const safeTitle = input.title.trim().slice(0, 160);
  const safeBody = input.body.trim().slice(0, 1000);
  const safeLink = sanitizeNotificationLinkPath(input.linkPath);

  try {
    const { data: inserted, error: insertErr } = await adminClient
      .from("notifications")
      .insert({
        recipient_email: normalizedEmail,
        recipient_user_id: input.recipientUserId ?? null,
        type: input.type,
        title: safeTitle,
        body: safeBody,
        link_path: safeLink,
        email_status: "pending",
      })
      .select("id")
      .single();

    if (insertErr || !inserted) {
      if (insertErr?.code !== "PGRST205" && insertErr?.code !== "42P01") {
        console.error("[notifications] insert failed", {
          code: insertErr?.code ?? null,
          message: insertErr?.message ?? "unknown",
        });
      }
      return;
    }

    const relayResult = await sendRelayEmail({
      to: normalizedEmail,
      subject: input.emailSubject ?? `[Metallum 8.0] ${safeTitle}`,
      heading: safeTitle,
      body: safeBody,
      actionLabel: input.actionLabel,
      actionPath: safeLink,
    });

    const { error: updateErr } = await adminClient
      .from("notifications")
      .update({ email_status: relayResult.status })
      .eq("id", inserted.id);

    if (updateErr) {
      console.error("[notifications] status update failed", {
        code: updateErr.code ?? null,
        message: updateErr.message,
      });
    }
  } catch (err) {
    console.error("[notifications] unexpected dispatch error", {
      message: err instanceof Error ? err.message : "unknown",
    });
  }
}

export async function loadNotificationsForMember(
  email: string,
  limit = 25
): Promise<{
  items: WorkspaceNotificationItem[];
  unreadCount: number;
  serverNowIso: string;
}> {
  assertServerOnly();
  const serverNowIso = new Date().toISOString();
  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { items: [], unreadCount: 0, serverNowIso };
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) {
    return { items: [], unreadCount: 0, serverNowIso };
  }

  try {
    const [listRes, countRes] = await Promise.all([
      adminClient
        .from("notifications")
        .select("id, type, title, body, link_path, is_read, email_status, created_at")
        .eq("recipient_email", normalizedEmail)
        .order("created_at", { ascending: false })
        .limit(limit),
      adminClient
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("recipient_email", normalizedEmail)
        .eq("is_read", false),
    ]);

    if (listRes.error || countRes.error) {
      return { items: [], unreadCount: 0, serverNowIso };
    }

    const items: WorkspaceNotificationItem[] = (
      (listRes.data ?? []) as Array<{
        id: string;
        type: string;
        title: string;
        body: string;
        link_path: string;
        is_read: boolean;
        email_status: string;
        created_at: string;
      }>
    ).map((row) => ({
      id: String(row.id),
      type: normalizeNotificationType(row.type),
      title: String(row.title),
      body: String(row.body),
      link_path: sanitizeNotificationLinkPath(row.link_path),
      is_read: Boolean(row.is_read),
      email_status: normalizeEmailStatus(row.email_status),
      created_at: String(row.created_at),
    }));

    return {
      items,
      unreadCount: countRes.count ?? 0,
      serverNowIso,
    };
  } catch {
    return { items: [], unreadCount: 0, serverNowIso };
  }
}
