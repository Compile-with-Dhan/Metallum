"use server";

import { revalidatePath } from "next/cache";
import { requireAdminSession } from "@/lib/admin-session";
import {
  createAdminSupabaseClient,
  writeAdminAuditLog,
} from "@/lib/supabase/admin";
import {
  isValidDepartmentSlug,
  validateDepartmentInput,
  type WorkDepartmentFieldErrors,
} from "@/lib/validation";

export type AdminDepartmentActionState =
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
      fieldErrors?: WorkDepartmentFieldErrors;
    };

function getField(formData: FormData, key: string): string {
  const raw = formData.get(key);
  return typeof raw === "string" ? raw : "";
}

function revalidateDepartmentPaths(): void {
  revalidatePath("/admin");
  revalidatePath("/workspace");
}

export async function createDepartmentAction(
  _prevState: AdminDepartmentActionState,
  formData: FormData
): Promise<AdminDepartmentActionState> {
  const admin = await requireAdminSession();
  if (admin.role !== "senior_admin" && admin.role !== "admin") {
    return { ok: false, error: "Admin role required." };
  }

  const validated = validateDepartmentInput({
    name: getField(formData, "name"),
    slug: getField(formData, "slug"),
    description: getField(formData, "description"),
    sortOrder: getField(formData, "sortOrder"),
  });

  if (!validated.data) {
    return {
      ok: false,
      error: "Please check the highlighted department fields.",
      fieldErrors: validated.fieldErrors,
    };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const payload = validated.data;
  const { error } = await adminClient.from("work_departments").insert({
    slug: payload.slug,
    name: payload.name,
    description: payload.description,
    sort_order: payload.sortOrder,
    is_active: true,
  });

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: "A department with this slug already exists.",
        fieldErrors: { slug: "Use a unique slug." },
      };
    }
    console.error("[admin-departments] create failed", {
      code: error.code ?? null,
      message: error.message,
    });
    return { ok: false, error: "Could not create department." };
  }

  await writeAdminAuditLog(admin.email, "department_create", payload.slug);
  revalidateDepartmentPaths();

  return {
    ok: true,
    data: {
      message: `Created department ${payload.name}.`,
      slug: payload.slug,
    },
  };
}

export async function updateDepartmentAction(
  _prevState: AdminDepartmentActionState,
  formData: FormData
): Promise<AdminDepartmentActionState> {
  const admin = await requireAdminSession();
  if (admin.role !== "senior_admin" && admin.role !== "admin") {
    return { ok: false, error: "Admin role required." };
  }

  const targetSlug = getField(formData, "originalSlug").trim().toLowerCase();
  if (!isValidDepartmentSlug(targetSlug)) {
    return { ok: false, error: "Invalid department slug." };
  }

  const validated = validateDepartmentInput({
    name: getField(formData, "name"),
    slug: targetSlug,
    description: getField(formData, "description"),
    sortOrder: getField(formData, "sortOrder"),
  });

  if (!validated.data) {
    return {
      ok: false,
      error: "Please check the highlighted department fields.",
      fieldErrors: validated.fieldErrors,
    };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const payload = validated.data;
  const { error } = await adminClient
    .from("work_departments")
    .update({
      name: payload.name,
      description: payload.description,
      sort_order: payload.sortOrder,
      updated_at: new Date().toISOString(),
    })
    .eq("slug", targetSlug);

  if (error) {
    console.error("[admin-departments] update failed", {
      slug: targetSlug,
      code: error.code ?? null,
      message: error.message,
    });
    return { ok: false, error: "Could not update department." };
  }

  await writeAdminAuditLog(admin.email, "department_update", targetSlug);
  revalidateDepartmentPaths();

  return {
    ok: true,
    data: {
      message: `Saved changes to ${payload.name}.`,
      slug: targetSlug,
    },
  };
}

export async function toggleDepartmentActiveAction(
  slug: string,
  nextActive: boolean
): Promise<AdminDepartmentActionState> {
  const admin = await requireAdminSession();
  if (admin.role !== "senior_admin" && admin.role !== "admin") {
    return { ok: false, error: "Admin role required." };
  }

  const normalizedSlug = slug.trim().toLowerCase();
  if (!isValidDepartmentSlug(normalizedSlug) || typeof nextActive !== "boolean") {
    return { ok: false, error: "Invalid department request." };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const { error } = await adminClient
    .from("work_departments")
    .update({
      is_active: nextActive,
      updated_at: new Date().toISOString(),
    })
    .eq("slug", normalizedSlug);

  if (error) {
    console.error("[admin-departments] toggle active failed", {
      slug: normalizedSlug,
      code: error.code ?? null,
      message: error.message,
    });
    return { ok: false, error: "Could not update department visibility." };
  }

  await writeAdminAuditLog(
    admin.email,
    nextActive ? "department_restore" : "department_archive",
    normalizedSlug
  );
  revalidateDepartmentPaths();

  return {
    ok: true,
    data: {
      message: nextActive ? "Department restored." : "Department archived.",
      slug: normalizedSlug,
    },
  };
}

export async function deleteDepartmentAction(
  slug: string
): Promise<AdminDepartmentActionState> {
  const admin = await requireAdminSession();
  if (admin.role !== "senior_admin" && admin.role !== "admin") {
    return { ok: false, error: "Admin role required." };
  }

  const normalizedSlug = slug.trim().toLowerCase();
  if (!isValidDepartmentSlug(normalizedSlug)) {
    return { ok: false, error: "Invalid department slug." };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return { ok: false, error: "Supabase secret key is not configured." };
  }

  const [tasksCountRes, sessionsCountRes] = await Promise.all([
    adminClient
      .from("work_tasks")
      .select("id", { count: "exact", head: true })
      .eq("department_slug", normalizedSlug),
    adminClient
      .from("work_sessions")
      .select("id", { count: "exact", head: true })
      .eq("department_slug", normalizedSlug),
  ]);

  if (tasksCountRes.error || sessionsCountRes.error) {
    console.error("[admin-departments] reference check failed", {
      slug: normalizedSlug,
      tasksCode: tasksCountRes.error?.code ?? null,
      sessionsCode: sessionsCountRes.error?.code ?? null,
    });
    return { ok: false, error: "Could not verify department references." };
  }

  const totalRefs = (tasksCountRes.count ?? 0) + (sessionsCountRes.count ?? 0);
  if (totalRefs > 0) {
    return {
      ok: false,
      error:
        "Cannot delete a department with existing tasks or work sessions. Archive it instead.",
    };
  }

  const { error } = await adminClient
    .from("work_departments")
    .delete()
    .eq("slug", normalizedSlug);

  if (error) {
    console.error("[admin-departments] delete failed", {
      slug: normalizedSlug,
      code: error.code ?? null,
      message: error.message,
    });
    return { ok: false, error: "Could not delete department." };
  }

  await writeAdminAuditLog(admin.email, "department_delete", normalizedSlug);
  revalidateDepartmentPaths();

  return {
    ok: true,
    data: {
      message: "Department deleted.",
      slug: normalizedSlug,
    },
  };
}
