"use server";

import { revalidatePath } from "next/cache";
import { getSiteMode } from "@/lib/admin-auth";
import { isAdminAuthenticated } from "@/lib/admin-session";
import { checkRateLimit } from "@/lib/rate-limit";
import { createClient } from "@/lib/supabase/server";
import {
  validateAccommodationInput,
  validateRegistrationInput,
  type ValidationFieldErrors,
} from "@/lib/validation";

export interface FormActionState {
  ok: boolean;
  message: string | null;
  fieldErrors?: ValidationFieldErrors;
}

function getStringField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function registerForEvent(
  _prevState: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  if (getSiteMode() === "coming-soon" && !(await isAdminAuthenticated())) {
    return { ok: false, message: "Registration is not open yet." };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { ok: false, message: "Something went wrong. Please try again." };
  }

  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();
  if (claimsError || !claimsData?.claims?.sub) {
    return { ok: false, message: "Please sign in to continue." };
  }

  const allowed = await checkRateLimit("register", claimsData.claims.sub, 10, 300);
  if (!allowed) {
    return {
      ok: false,
      message: "Too many attempts. Please wait a few minutes and try again.",
    };
  }

  const validated = validateRegistrationInput({
    eventSlug: getStringField(formData, "eventSlug"),
    phone: getStringField(formData, "phone"),
    college: getStringField(formData, "college"),
    inGameName: getStringField(formData, "inGameName"),
    inGameId: getStringField(formData, "inGameId"),
  });

  if (!validated.data) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors: validated.fieldErrors,
    };
  }

  const { error } = validated.data.inGameName
    ? await supabase.from("registrations").insert({
        event_slug: validated.data.eventSlug,
        phone: validated.data.phone,
        college: validated.data.college,
        in_game_name: validated.data.inGameName,
        in_game_id: validated.data.inGameId ?? "",
      })
    : await supabase.from("registrations").insert({
        event_slug: validated.data.eventSlug,
        phone: validated.data.phone,
        college: validated.data.college,
      });

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        message: "You have already registered for this event.",
      };
    }
    if (error.code === "42501") {
      return {
        ok: false,
        message: "Registration for this event is closed.",
      };
    }
    return { ok: false, message: "Something went wrong. Please try again." };
  }

  revalidatePath(`/events/${validated.data.eventSlug}`);
  revalidatePath("/profile");
  return { ok: true, message: "Registration confirmed." };
}

export async function requestAccommodation(
  _prevState: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  if (getSiteMode() === "coming-soon" && !(await isAdminAuthenticated())) {
    return { ok: false, message: "Accommodation requests are not open yet." };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { ok: false, message: "Something went wrong. Please try again." };
  }

  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();
  if (claimsError || !claimsData?.claims?.sub) {
    return { ok: false, message: "Please sign in to continue." };
  }

  const allowed = await checkRateLimit(
    "accommodation",
    claimsData.claims.sub,
    10,
    300
  );
  if (!allowed) {
    return {
      ok: false,
      message: "Too many attempts. Please wait a few minutes and try again.",
    };
  }

  const validated = validateAccommodationInput({
    phone: getStringField(formData, "phone"),
    college: getStringField(formData, "college"),
    checkIn: getStringField(formData, "checkIn"),
    checkOut: getStringField(formData, "checkOut"),
  });

  if (!validated.data) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors: validated.fieldErrors,
    };
  }

  const { error } = await supabase.from("accommodation_requests").insert({
    phone: validated.data.phone,
    college: validated.data.college,
    check_in: validated.data.checkIn,
    check_out: validated.data.checkOut,
  });

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        message:
          "You have already sent a request. Contact us to change it.",
      };
    }
    return { ok: false, message: "Something went wrong. Please try again." };
  }

  revalidatePath("/accommodation");
  revalidatePath("/profile");
  return { ok: true, message: "Accommodation request submitted." };
}
