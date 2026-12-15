"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdminSession } from "@/lib/admin-session";
import {
  createAdminSupabaseClient,
  writeAdminAuditLog,
} from "@/lib/supabase/admin";
import {
  isValidEventSlug,
  validateAdminEventInput,
  type AdminEventFieldErrors,
} from "@/lib/validation";

export type AdminEventActionState =
  | {
      ok: true;
      data: {
        message: string;
        slug?: string;
      };
      error?: never;
      fieldErrors?: never;
    }
  | {
      ok: false;
      data?: never;
      error: string | null;
      fieldErrors?: AdminEventFieldErrors;
    };

function getField(formData: FormData, key: string): string {
  const raw = formData.get(key);
  return typeof raw === "string" ? raw : "";
}

function revalidateEventPaths(slug: string): void {
  updateTag("events");
  revalidatePath("/");
  revalidatePath("/events");
  revalidatePath(`/events/${slug}`);
  revalidatePath("/lab");
  revalidatePath("/admin");
  revalidatePath("/sitemap.xml");
}

export async function createAdminEventAction(
  _prevState: AdminEventActionState,
  formData: FormData
): Promise<AdminEventActionState> {
  const admin = await requireAdminSession();
  if (admin.role !== "senior_admin" && admin.role !== "admin") {
    return { ok: false, error: "Admin role required." };
  }

  const validated = validateAdminEventInput({
    title: getField(formData, "title"),
    slug: getField(formData, "slug"),
    questCode: getField(formData, "questCode"),
    category: getField(formData, "category"),
    tagline: getField(formData, "tagline"),
    description: getField(formData, "description"),
    eventDate: getField(formData, "eventDate"),
    venue: getField(formData, "venue"),
    prize: getField(formData, "prize"),
    fee: getField(formData, "fee"),
    teamSize: getField(formData, "teamSize"),
    posterUrl: getField(formData, "posterUrl"),
    rules: getField(formData, "rules"),
    sortOrder: getField(formData, "sortOrder"),
  });

  if (!validated.data) {
    return {
      ok: false,
      error: "Please check the highlighted event fields.",
      fieldErrors: validated.fieldErrors,
    };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const payload = validated.data;
  const { error } = await adminClient.from("events").insert({
    slug: payload.slug,
    quest_code: payload.questCode,
    title: payload.title,
    category: payload.category,
    tagline: payload.tagline,
    description: payload.description,
    event_date: payload.eventDate,
    venue: payload.venue,
    prize: payload.prize,
    fee: payload.fee,
    team_size: payload.teamSize,
    poster_url: payload.posterUrl,
    rules: payload.rules,
    sort_order: payload.sortOrder,
    is_active: true,
  });

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: "An event with this slug already exists.",
        fieldErrors: { slug: "Use a unique slug." },
      };
    }
    console.error("[admin-events] create failed", {
      code: error.code ?? null,
      message: error.message,
    });
    return { ok: false, error: "Could not create event." };
  }

  await writeAdminAuditLog(admin.email, "event_create", payload.slug);
  revalidateEventPaths(payload.slug);

  return {
    ok: true,
    data: {
      message: `Created ${payload.title}.`,
      slug: payload.slug,
    },
  };
}

export async function updateAdminEventAction(
  _prevState: AdminEventActionState,
  formData: FormData
): Promise<AdminEventActionState> {
  const admin = await requireAdminSession();
  if (admin.role !== "senior_admin" && admin.role !== "admin") {
    return { ok: false, error: "Admin role required." };
  }

  const targetSlug = getField(formData, "originalSlug").trim().toLowerCase();
  if (!isValidEventSlug(targetSlug)) {
    return { ok: false, error: "Invalid event slug." };
  }

  const validated = validateAdminEventInput({
    title: getField(formData, "title"),
    slug: targetSlug,
    questCode: getField(formData, "questCode"),
    category: getField(formData, "category"),
    tagline: getField(formData, "tagline"),
    description: getField(formData, "description"),
    eventDate: getField(formData, "eventDate"),
    venue: getField(formData, "venue"),
    prize: getField(formData, "prize"),
    fee: getField(formData, "fee"),
    teamSize: getField(formData, "teamSize"),
    posterUrl: getField(formData, "posterUrl"),
    rules: getField(formData, "rules"),
    sortOrder: getField(formData, "sortOrder"),
  });

  if (!validated.data) {
    return {
      ok: false,
      error: "Please check the highlighted event fields.",
      fieldErrors: validated.fieldErrors,
    };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const payload = validated.data;
  const { error } = await adminClient
    .from("events")
    .update({
      quest_code: payload.questCode,
      title: payload.title,
      category: payload.category,
      tagline: payload.tagline,
      description: payload.description,
      event_date: payload.eventDate,
      venue: payload.venue,
      prize: payload.prize,
      fee: payload.fee,
      team_size: payload.teamSize,
      poster_url: payload.posterUrl,
      rules: payload.rules,
      sort_order: payload.sortOrder,
      updated_at: new Date().toISOString(),
    })
    .eq("slug", targetSlug);

  if (error) {
    console.error("[admin-events] update failed", {
      slug: targetSlug,
      code: error.code ?? null,
      message: error.message,
    });
    return { ok: false, error: "Could not update event." };
  }

  await writeAdminAuditLog(admin.email, "event_update", targetSlug);
  revalidateEventPaths(targetSlug);

  return {
    ok: true,
    data: {
      message: `Saved changes to ${payload.title}.`,
      slug: targetSlug,
    },
  };
}

export async function toggleAdminEventActiveAction(
  slug: string,
  nextActive: boolean
): Promise<AdminEventActionState> {
  const admin = await requireAdminSession();
  if (admin.role !== "senior_admin" && admin.role !== "admin") {
    return { ok: false, error: "Admin role required." };
  }

  const normalizedSlug = slug.trim().toLowerCase();
  if (!isValidEventSlug(normalizedSlug) || typeof nextActive !== "boolean") {
    return { ok: false, error: "Invalid event archive request." };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const { error } = await adminClient
    .from("events")
    .update({
      is_active: nextActive,
      updated_at: new Date().toISOString(),
    })
    .eq("slug", normalizedSlug);

  if (error) {
    console.error("[admin-events] toggle active failed", {
      slug: normalizedSlug,
      code: error.code ?? null,
      message: error.message,
    });
    return { ok: false, error: "Could not update event visibility." };
  }

  await writeAdminAuditLog(
    admin.email,
    nextActive ? "event_restore" : "event_archive",
    normalizedSlug
  );
  revalidateEventPaths(normalizedSlug);

  return {
    ok: true,
    data: {
      message: nextActive ? "Event restored." : "Event archived.",
      slug: normalizedSlug,
    },
  };
}

export async function deleteAdminEventAction(
  slug: string
): Promise<AdminEventActionState> {
  const admin = await requireAdminSession();
  if (admin.role !== "senior_admin" && admin.role !== "admin") {
    return { ok: false, error: "Admin role required." };
  }

  const normalizedSlug = slug.trim().toLowerCase();
  if (!isValidEventSlug(normalizedSlug)) {
    return { ok: false, error: "Invalid event slug." };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const { count, error: countError } = await adminClient
    .from("event_registrations")
    .select("id", { count: "exact", head: true })
    .eq("event_slug", normalizedSlug);

  if (countError) {
    console.error("[admin-events] registration count check failed", {
      slug: normalizedSlug,
      code: countError.code ?? null,
      message: countError.message,
    });
    return { ok: false, error: "Could not verify event registrations." };
  }

  if ((count ?? 0) > 0) {
    return {
      ok: false,
      error:
        "Cannot delete an event with existing registrations. Archive it instead.",
    };
  }

  const { error } = await adminClient
    .from("events")
    .delete()
    .eq("slug", normalizedSlug);

  if (error) {
    console.error("[admin-events] delete failed", {
      slug: normalizedSlug,
      code: error.code ?? null,
      message: error.message,
    });
    return { ok: false, error: "Could not delete event." };
  }

  await writeAdminAuditLog(admin.email, "event_delete", normalizedSlug);
  revalidateEventPaths(normalizedSlug);

  return {
    ok: true,
    data: {
      message: "Event deleted.",
      slug: normalizedSlug,
    },
  };
}
