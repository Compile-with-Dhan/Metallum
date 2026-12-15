"use server";

import { revalidatePath } from "next/cache";
import { requireAdminSession } from "@/lib/admin-session";
import {
  deleteAccommodationRequestAdmin,
  deleteEventRegistrationAdmin,
  updateAccommodationStatusAdmin,
} from "@/lib/supabase/admin";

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
  if (admin.role !== "senior_admin" && admin.role !== "admin") {
    return { ok: false, message: "Admin role required." };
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

export async function deleteEventRegistrationAction(
  registrationId: string
): Promise<{ ok: boolean; message: string | null }> {
  const admin = await requireAdminSession();
  if (admin.role !== "senior_admin" && admin.role !== "admin") {
    return { ok: false, message: "Admin role required." };
  }

  const normalizedId =
    typeof registrationId === "string" ? registrationId.trim() : "";
  if (!UUID_REGEX.test(normalizedId)) {
    return { ok: false, message: "Invalid registration identifier." };
  }

  const result = await deleteEventRegistrationAdmin(normalizedId, admin.email);
  if (!result.ok) {
    return { ok: false, message: result.error };
  }

  revalidatePath("/admin");
  revalidatePath("/profile");
  revalidatePath("/events");
  if (result.eventSlug) {
    revalidatePath(`/events/${result.eventSlug}`);
  }
  return { ok: true, message: null };
}

export async function deleteAccommodationRequestAction(
  requestId: string
): Promise<{ ok: boolean; message: string | null }> {
  const admin = await requireAdminSession();
  if (admin.role !== "senior_admin" && admin.role !== "admin") {
    return { ok: false, message: "Admin role required." };
  }

  const normalizedId = typeof requestId === "string" ? requestId.trim() : "";
  if (!UUID_REGEX.test(normalizedId)) {
    return { ok: false, message: "Invalid request identifier." };
  }

  const result = await deleteAccommodationRequestAdmin(
    normalizedId,
    admin.email
  );
  if (!result.ok) {
    return { ok: false, message: result.error };
  }

  revalidatePath("/admin");
  revalidatePath("/accommodation");
  revalidatePath("/profile");
  return { ok: true, message: null };
}
