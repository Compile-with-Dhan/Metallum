"use server";

import { revalidatePath } from "next/cache";
import { getPublicEventBySlug } from "@/lib/events";
import { checkRateLimit } from "@/lib/rate-limit";
import { createClient, getAuthenticatedUser } from "@/lib/supabase/server";
import {
  validateAccommodationInput,
  validateRegistrationInput,
  type ValidationFieldErrors,
} from "@/lib/validation";

export type FormActionState =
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
      fieldErrors?: ValidationFieldErrors;
    };

function getStringField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function resolveParticipantName(
  profileFullName: unknown,
  claimName: string | null,
  email: string
): string {
  if (typeof profileFullName === "string" && profileFullName.trim().length >= 2) {
    return profileFullName.trim().slice(0, 120);
  }
  if (claimName && claimName.trim().length >= 2) {
    return claimName.trim().slice(0, 120);
  }
  const emailLocal = email.split("@")[0]?.trim() || email;
  if (emailLocal.length >= 2) {
    return emailLocal.slice(0, 120);
  }
  return "Participant";
}

export async function registerForEvent(
  _prevState: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const supabase = await createClient();
  const authUser = supabase ? await getAuthenticatedUser() : null;

  if (!supabase || !authUser || !authUser.email) {
    return { ok: false, error: "Please sign in to continue." };
  }

  const allowed = await checkRateLimit("register", authUser.id, 10, 300);
  if (!allowed) {
    return {
      ok: false,
      error: "Too many attempts. Please wait a few minutes and try again.",
    };
  }

  const validated = validateRegistrationInput({
    eventSlug: getStringField(formData, "eventSlug"),
    phone: getStringField(formData, "phone"),
    college: getStringField(formData, "college"),
    inGameName: getStringField(formData, "inGameName"),
    inGameId: getStringField(formData, "inGameId"),
    teamName: getStringField(formData, "teamName"),
  });

  if (!validated.data) {
    return {
      ok: false,
      error: "Please check the highlighted fields.",
      fieldErrors: validated.fieldErrors,
    };
  }

  const eventItem = await getPublicEventBySlug(validated.data.eventSlug);
  if (!eventItem || !eventItem.registrationOpen) {
    return { ok: false, error: "Registration for this event is closed." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", authUser.id)
    .maybeSingle();

  const fullName = resolveParticipantName(
    profile?.full_name,
    authUser.fullName,
    authUser.email
  );

  const { error } = await supabase.from("event_registrations").insert({
    user_id: authUser.id,
    event_slug: validated.data.eventSlug,
    full_name: fullName,
    email: authUser.email,
    phone: validated.data.phone,
    college: validated.data.college,
    team_name: validated.data.teamName,
  });

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: "Already registered.",
      };
    }
    return { ok: false, error: "Something went wrong. Please try again." };
  }

  revalidatePath(`/events/${validated.data.eventSlug}`);
  revalidatePath("/profile");
  revalidatePath("/admin");
  return { ok: true, data: { message: "Registration confirmed." } };
}

export async function requestAccommodation(
  _prevState: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const supabase = await createClient();
  const authUser = supabase ? await getAuthenticatedUser() : null;

  if (!supabase || !authUser || !authUser.email) {
    return { ok: false, error: "Please sign in to continue." };
  }

  const allowed = await checkRateLimit("accommodation", authUser.id, 10, 300);
  if (!allowed) {
    return {
      ok: false,
      error: "Too many attempts. Please wait a few minutes and try again.",
    };
  }

  const validated = validateAccommodationInput({
    phone: getStringField(formData, "phone"),
    college: getStringField(formData, "college"),
    checkIn: getStringField(formData, "checkIn"),
    checkOut: getStringField(formData, "checkOut"),
    notes: getStringField(formData, "notes"),
  });

  if (!validated.data) {
    return {
      ok: false,
      error: "Please check the highlighted fields.",
      fieldErrors: validated.fieldErrors,
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", authUser.id)
    .maybeSingle();

  const fullName = resolveParticipantName(
    profile?.full_name,
    authUser.fullName,
    authUser.email
  );

  const { error } = await supabase.from("accommodation_requests").insert({
    user_id: authUser.id,
    full_name: fullName,
    email: authUser.email,
    phone: validated.data.phone,
    college: validated.data.college,
    check_in: validated.data.checkIn,
    check_out: validated.data.checkOut,
    notes: validated.data.notes,
  });

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: "Request already submitted.",
      };
    }
    return { ok: false, error: "Something went wrong. Please try again." };
  }

  revalidatePath("/accommodation");
  revalidatePath("/profile");
  revalidatePath("/admin");
  return { ok: true, data: { message: "Accommodation request submitted." } };
}
