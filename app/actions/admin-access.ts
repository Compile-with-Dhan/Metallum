"use server";

import { revalidatePath } from "next/cache";
import { isEnvSeniorAdmin } from "@/lib/admin-auth";
import { requireAdminSession } from "@/lib/admin-session";
import type { TeamRole } from "@/lib/admin-types";
import { createAndDispatchNotification } from "@/lib/notifications";
import {
  createAdminSupabaseClient,
  writeAdminAuditLog,
} from "@/lib/supabase/admin";
import {
  normalizeAdminEmail,
  validateAdminAccessInput,
  type AdminAccessFieldErrors,
} from "@/lib/validation";

export type AdminAccessActionState =
  | {
      ok: true;
      data: {
        message: string;
      };
      error?: never;
      fieldErrors?: never;
    }
  | {
      ok: false;
      data?: never;
      error: string | null;
      fieldErrors?: AdminAccessFieldErrors;
    };

const ROLE_LABELS: Record<TeamRole, string> = {
  senior_admin: "Senior Admin",
  admin: "Admin",
  team_head: "Team Head",
  team_member: "Team Member",
};

function getField(formData: FormData, key: string): string {
  const raw = formData.get(key);
  return typeof raw === "string" ? raw : "";
}

function getFieldArray(formData: FormData, key: string): string[] {
  return formData
    .getAll(key)
    .filter((value): value is string => typeof value === "string");
}

function isEscalatedRole(role: string | null | undefined): boolean {
  return role === "senior_admin" || role === "admin";
}

function revalidateAccessPaths(): void {
  revalidatePath("/admin");
  revalidatePath("/workspace");
}

export async function grantAdminAccessAction(
  _prevState: AdminAccessActionState,
  formData: FormData
): Promise<AdminAccessActionState> {
  const actor = await requireAdminSession();

  const validated = validateAdminAccessInput({
    email: getField(formData, "email"),
    role: getField(formData, "role"),
    note: getField(formData, "note"),
    departmentSlugs: getFieldArray(formData, "departmentSlugs"),
    eventSlugs: getFieldArray(formData, "eventSlugs"),
  });

  if (!validated.data) {
    return {
      ok: false,
      error: "Please check the highlighted fields.",
      fieldErrors: validated.fieldErrors,
    };
  }

  if (isEnvSeniorAdmin(validated.data.email)) {
    return {
      ok: false,
      error: "This email is already a permanent Senior Admin (ENV).",
      fieldErrors: {
        email: "This email is already a permanent Senior Admin (ENV).",
      },
    };
  }

  if (actor.role !== "senior_admin" && isEscalatedRole(validated.data.role)) {
    return {
      ok: false,
      error: "Only Senior Admins can manage Admin or Senior Admin roles.",
      fieldErrors: {
        role: "Only Senior Admins can assign Admin or Senior Admin roles.",
      },
    };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const { data: existingEntry } = await adminClient
    .from("admin_access")
    .select("role")
    .eq("email", validated.data.email)
    .maybeSingle();

  if (
    actor.role !== "senior_admin" &&
    existingEntry &&
    isEscalatedRole(existingEntry.role)
  ) {
    return {
      ok: false,
      error: "Only Senior Admins can manage Admin or Senior Admin roles.",
    };
  }

  const { error } = await adminClient.from("admin_access").upsert(
    {
      email: validated.data.email,
      role: validated.data.role,
      department_slugs: validated.data.departmentSlugs,
      event_slugs: validated.data.eventSlugs,
      note: validated.data.note,
      is_active: true,
      added_by: actor.email,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "email" }
  );

  if (error) {
    console.error("[admin-access] grant failed", {
      code: error.code ?? null,
      message: error.message,
    });
    return { ok: false, error: "Could not save team member access." };
  }

  const { data: recipientProfile } = await adminClient
    .from("profiles")
    .select("id")
    .ilike("email", validated.data.email)
    .maybeSingle();

  const roleDisplay = ROLE_LABELS[validated.data.role];
  const scopeParts = [
    ...(validated.data.departmentSlugs.length > 0
      ? [`Departments: ${validated.data.departmentSlugs.join(", ")}`]
      : []),
    ...(validated.data.eventSlugs.length > 0
      ? [`Events: ${validated.data.eventSlugs.join(", ")}`]
      : []),
  ];
  const scopeInfo = scopeParts.length > 0 ? ` (${scopeParts.join(" · ")})` : "";
  const notificationBody = `Your Metallum role was updated to ${roleDisplay}${scopeInfo} by ${actor.email}.`;

  await createAndDispatchNotification({
    recipientEmail: validated.data.email,
    recipientUserId:
      recipientProfile && typeof recipientProfile.id === "string"
        ? recipientProfile.id
        : null,
    type: "role_updated",
    title: `Role Assigned: ${roleDisplay}`,
    body: notificationBody,
    linkPath: "/workspace",
    emailSubject: "[Metallum 8.0] Team Workspace Access Granted",
    actionLabel: "Open Team Workspace",
  });

  await writeAdminAuditLog(
    actor.email,
    "admin_access_grant",
    `${validated.data.email}:${validated.data.role}`
  );
  revalidateAccessPaths();

  return {
    ok: true,
    data: {
      message: `Access updated for ${validated.data.email} (${roleDisplay}).`,
    },
  };
}

export async function revokeAdminAccessAction(
  email: string,
  nextActive = false
): Promise<AdminAccessActionState> {
  const actor = await requireAdminSession();
  const normalized = normalizeAdminEmail(email);

  if (!normalized || isEnvSeniorAdmin(normalized) || normalized === actor.email) {
    return {
      ok: false,
      error: "Cannot revoke a permanent Senior Admin or your own account.",
    };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const { data: existingEntry } = await adminClient
    .from("admin_access")
    .select("role")
    .eq("email", normalized)
    .maybeSingle();

  if (
    actor.role !== "senior_admin" &&
    existingEntry &&
    isEscalatedRole(existingEntry.role)
  ) {
    return {
      ok: false,
      error: "Only Senior Admins can manage Admin or Senior Admin roles.",
    };
  }

  const { error } = await adminClient
    .from("admin_access")
    .update({
      is_active: Boolean(nextActive),
      updated_at: new Date().toISOString(),
    })
    .eq("email", normalized);

  if (error) {
    console.error("[admin-access] revoke failed", {
      code: error.code ?? null,
      message: error.message,
    });
    return { ok: false, error: "Could not update access status." };
  }

  await writeAdminAuditLog(
    actor.email,
    nextActive ? "admin_access_restore" : "admin_access_revoke",
    normalized
  );
  revalidateAccessPaths();

  return {
    ok: true,
    data: {
      message: nextActive
        ? `Restored access for ${normalized}.`
        : `Revoked access for ${normalized}.`,
    },
  };
}

export async function deleteAdminAccessAction(
  email: string
): Promise<AdminAccessActionState> {
  const actor = await requireAdminSession();
  const normalized = normalizeAdminEmail(email);

  if (!normalized || isEnvSeniorAdmin(normalized) || normalized === actor.email) {
    return {
      ok: false,
      error: "Cannot remove a permanent Senior Admin or your own account.",
    };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const { data: existingEntry } = await adminClient
    .from("admin_access")
    .select("role")
    .eq("email", normalized)
    .maybeSingle();

  if (
    actor.role !== "senior_admin" &&
    existingEntry &&
    isEscalatedRole(existingEntry.role)
  ) {
    return {
      ok: false,
      error: "Only Senior Admins can manage Admin or Senior Admin roles.",
    };
  }

  const { error } = await adminClient
    .from("admin_access")
    .delete()
    .eq("email", normalized);

  if (error) {
    console.error("[admin-access] delete failed", {
      code: error.code ?? null,
      message: error.message,
    });
    return { ok: false, error: "Could not remove team access entry." };
  }

  await writeAdminAuditLog(actor.email, "admin_access_delete", normalized);
  revalidateAccessPaths();

  return {
    ok: true,
    data: {
      message: `Removed ${normalized} from team roster.`,
    },
  };
}
