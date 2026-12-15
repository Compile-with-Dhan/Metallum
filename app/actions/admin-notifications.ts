"use server";

import { requireAdminSession } from "@/lib/admin-session";
import { getGmailRelayConfig, sendRelayEmail } from "@/lib/notifications";
import { checkRateLimit } from "@/lib/rate-limit";
import { writeAdminAuditLog } from "@/lib/supabase/admin";

export interface TestGmailRelayResult {
  ok: boolean;
  message: string;
}

export async function sendTestGmailRelayAction(): Promise<TestGmailRelayResult> {
  const admin = await requireAdminSession();
  if (!admin.isEnvOwner && admin.role !== "senior_admin") {
    return {
      ok: false,
      message: "Only Senior Admins or Owners can send a relay test email.",
    };
  }

  const allowed = await checkRateLimit("admin-test-email", admin.sub, 5, 600);
  if (!allowed) {
    return {
      ok: false,
      message: "Rate limit reached. Please wait a few minutes before testing again.",
    };
  }

  const config = getGmailRelayConfig();
  if (!config) {
    return {
      ok: false,
      message:
        "GMAIL_RELAY_URL or GMAIL_RELAY_SECRET is missing or invalid in server environment variables.",
    };
  }

  const result = await sendRelayEmail({
    to: admin.email,
    subject: "[Metallum 8.0] Gmail Notification Relay Test",
    heading: "Gmail Notification Relay Active",
    body: `This is a test dispatch sent from the Metallum 8.0 Admin System Health panel for ${admin.email}.`,
    actionLabel: "Open Admin Health",
    actionPath: "/admin?tab=health",
  });

  if (result.status !== "sent") {
    return {
      ok: false,
      message: result.error ?? "Failed to dispatch test email via Gmail relay.",
    };
  }

  await writeAdminAuditLog(admin.email, "test_gmail_relay", admin.email);

  const quotaSuffix =
    typeof result.remainingQuota === "number"
      ? ` (Remaining daily quota: ${result.remainingQuota})`
      : "";

  return {
    ok: true,
    message: `Test email sent to ${admin.email}${quotaSuffix}.`,
  };
}
