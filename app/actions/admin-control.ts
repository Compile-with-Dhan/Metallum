"use server";

import { revalidatePath } from "next/cache";
import { requireAdminSession } from "@/lib/admin-session";
import { updateAccommodationStatusAdmin } from "@/lib/supabase/admin";

export interface AccommodationStatusActionState {
  ok: boolean;
  message: string | null;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function updateAccommodationStatus(
  _prevState: AccommodationStatusActionState,
  formData: FormData
): Promise<AccommodationStatusActionState> {
  const admin = await requireAdminSession();
  if (admin.role === "coordinator") {
    return { ok: false, message: "Coordinators have view-only access." };
  }

  const rawId = formData.get("requestId");
  const rawStatus = formData.get("status");

  const requestId = typeof rawId === "string" ? rawId.trim() : "";
  const status = typeof rawStatus === "string" ? rawStatus.trim() : "";

  if (!UUID_REGEX.test(requestId)) {
    return { ok: false, message: "Invalid request identifier." };
  }

  if (status !== "pending" && status !== "approved" && status !== "rejected") {
    return { ok: false, message: "Invalid accommodation status." };
  }

  const result = await updateAccommodationStatusAdmin(requestId, status);
  if (!result.ok) {
    return { ok: false, message: result.error ?? "Update failed." };
  }

  revalidatePath("/admin");
  revalidatePath("/accommodation");
  revalidatePath("/profile");
  return { ok: true, message: "Updated." };
}
