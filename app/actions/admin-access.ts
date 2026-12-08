"use server";

import { revalidatePath } from "next/cache";
import { isOwnerEmail } from "@/lib/admin-auth";
import { requireOwnerSession } from "@/lib/admin-session";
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

function getField(formData: FormData, key: string): string {
  const raw = formData.get(key);
  return typeof raw === "string" ? raw : "";
}

export async function grantAdminAccessAction(
  _prevState: AdminAccessActionState,
  formData: FormData
): Promise<AdminAccessActionState> {
  const owner = await requireOwnerSession();

  const validated = validateAdminAccessInput({
    email: getField(formData, "email"),
    role: getField(formData, "role"),
    note: getField(formData, "note"),
  });

  if (!validated.data) {
    return {
      ok: false,
      error: "Please check the highlighted fields.",
      fieldErrors: validated.fieldErrors,
    };
  }

  if (isOwnerEmail(validated.data.email)) {
    return {
      ok: false,
      error: "This email is already a permanent owner.",
      fieldErrors: { email: "This email is already a permanent owner." },
    };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const { error } = await adminClient.from("admin_access").upsert(
    {
      email: validated.data.email,
      role: validated.data.role,
      note: validated.data.note,
      is_active: true,
      added_by: owner.email,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "email" }
  );

  if (error) {
    console.error("[admin-access] grant failed", {
      code: error.code ?? null,
      message: error.message,
    });
    return { ok: false, error: "Could not grant admin access." };
  }

  await writeAdminAuditLog(
    owner.email,
    "admin_access_grant",
    `${validated.data.email}:${validated.data.role}`
  );
  revalidatePath("/admin");

  return {
    ok: true,
    data: {
      message: `Access granted to ${validated.data.email} (${validated.data.role}).`,
    },
  };
}

export async function revokeAdminAccessAction(
  email: string,
  nextActive = false
): Promise<AdminAccessActionState> {
  const owner = await requireOwnerSession();
  const normalized = normalizeAdminEmail(email);

  if (!normalized || isOwnerEmail(normalized) || normalized === owner.email) {
    return {
      ok: false,
      error: "Cannot revoke a permanent owner account.",
    };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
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
    owner.email,
    nextActive ? "admin_access_restore" : "admin_access_revoke",
    normalized
  );
  revalidatePath("/admin");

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
  const owner = await requireOwnerSession();
  const normalized = normalizeAdminEmail(email);

  if (!normalized || isOwnerEmail(normalized) || normalized === owner.email) {
    return {
      ok: false,
      error: "Cannot remove a permanent owner account.",
    };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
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
    return { ok: false, error: "Could not remove admin access entry." };
  }

  await writeAdminAuditLog(owner.email, "admin_access_delete", normalized);
  revalidatePath("/admin");

  return {
    ok: true,
    data: {
      message: `Removed ${normalized} from admin access list.`,
    },
  };
}
