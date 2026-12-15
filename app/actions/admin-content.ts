"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdminSession } from "@/lib/admin-session";
import {
  createAdminSupabaseClient,
  writeAdminAuditLog,
} from "@/lib/supabase/admin";
import {
  validateAccommodationSectionInput,
  validateMerchSectionInput,
  validateSponsorsSectionInput,
  validateTeamSectionInput,
} from "@/lib/validation";

export type AdminContentActionState =
  | {
      ok: true;
      data: { message: string };
      error?: never;
    }
  | {
      ok: false;
      data?: never;
      error: string;
    };

function parseJsonPayload(formData: FormData): unknown {
  const raw = formData.get("payload");
  if (typeof raw !== "string" || raw.length > 100_000) {
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function revalidateContentPaths(): void {
  updateTag("site-sections");
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/merch");
  revalidatePath("/accommodation");
  revalidatePath("/sponsors");
  revalidatePath("/team");
  revalidatePath("/lab");
  revalidatePath("/admin");
}

async function saveSiteSection(
  adminEmail: string,
  key: "merch" | "accommodation" | "sponsors" | "team",
  payload: unknown
): Promise<AdminContentActionState> {
  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const { error } = await adminClient.from("site_sections").upsert(
    {
      key,
      payload,
      updated_by: adminEmail,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "key" }
  );

  if (error) {
    console.error("[admin-content] save failed", {
      key,
      code: error.code ?? null,
      message: error.message,
    });
    return {
      ok: false,
      error:
        error.code === "PGRST205" || error.code === "42P01"
          ? "Site sections table missing. Run supabase/schema.sql in Supabase SQL Editor."
          : "Could not save changes.",
    };
  }

  await writeAdminAuditLog(adminEmail, "site_section_update", key);
  revalidateContentPaths();

  return {
    ok: true,
    data: { message: `Saved ${key} updates and synced live site.` },
  };
}

export async function saveMerchSectionAction(
  _prevState: AdminContentActionState,
  formData: FormData
): Promise<AdminContentActionState> {
  const admin = await requireAdminSession();
  if (admin.role !== "senior_admin" && admin.role !== "admin") {
    return { ok: false, error: "Admin role required." };
  }

  const validated = validateMerchSectionInput(parseJsonPayload(formData));
  if (!validated.data) {
    return { ok: false, error: validated.error ?? "Invalid merchandise data." };
  }

  return saveSiteSection(admin.email, "merch", validated.data);
}

export async function saveAccommodationSectionAction(
  _prevState: AdminContentActionState,
  formData: FormData
): Promise<AdminContentActionState> {
  const admin = await requireAdminSession();
  if (admin.role !== "senior_admin" && admin.role !== "admin") {
    return { ok: false, error: "Admin role required." };
  }

  const validated = validateAccommodationSectionInput(
    parseJsonPayload(formData)
  );
  if (!validated.data) {
    return {
      ok: false,
      error: validated.error ?? "Invalid accommodation details.",
    };
  }

  return saveSiteSection(admin.email, "accommodation", validated.data);
}

export async function saveSponsorsSectionAction(
  _prevState: AdminContentActionState,
  formData: FormData
): Promise<AdminContentActionState> {
  const admin = await requireAdminSession();
  if (admin.role !== "senior_admin" && admin.role !== "admin") {
    return { ok: false, error: "Admin role required." };
  }

  const validated = validateSponsorsSectionInput(parseJsonPayload(formData));
  if (!validated.data) {
    return { ok: false, error: validated.error ?? "Invalid sponsors data." };
  }

  return saveSiteSection(admin.email, "sponsors", validated.data);
}

export async function saveTeamSectionAction(
  _prevState: AdminContentActionState,
  formData: FormData
): Promise<AdminContentActionState> {
  const admin = await requireAdminSession();
  if (admin.role !== "senior_admin" && admin.role !== "admin") {
    return { ok: false, error: "Admin role required." };
  }

  const validated = validateTeamSectionInput(parseJsonPayload(formData));
  if (!validated.data) {
    return { ok: false, error: validated.error ?? "Invalid team data." };
  }

  return saveSiteSection(admin.email, "team", validated.data);
}
