import { getEventBySlug } from "@/content/events";

export interface ValidationFieldErrors {
  eventSlug?: string;
  phone?: string;
  college?: string;
  inGameName?: string;
  inGameId?: string;
  teamName?: string;
  checkIn?: string;
  checkOut?: string;
  notes?: string;
}

export interface ValidatedRegistration {
  eventSlug: string;
  phone: string;
  college: string;
  teamName: string | null;
}

export interface ValidatedAccommodation {
  phone: string;
  college: string;
  checkIn: string;
  checkOut: string;
  notes: string | null;
}

const PHONE_REGEX = /^[0-9]{10}$/;
const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const RIOT_ID_REGEX = /^[^#]{1,48}#[A-Za-z0-9]{2,10}$/;

export function isEsportsEvent(slug: string): boolean {
  return slug === "bgmi" || slug === "valorant";
}

export function isValidIsoDate(value: string): boolean {
  const match = ISO_DATE_REGEX.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export function validateRegistrationInput(raw: {
  eventSlug: string;
  phone: string;
  college: string;
  inGameName?: string;
  inGameId?: string;
  teamName?: string;
}): { data?: ValidatedRegistration; fieldErrors?: ValidationFieldErrors } {
  const eventSlug = raw.eventSlug.trim();
  const phone = raw.phone.trim();
  const college = raw.college.trim();
  const inGameName = (raw.inGameName ?? "").trim();
  const inGameId = (raw.inGameId ?? "").trim();
  const optionalTeam = (raw.teamName ?? "").trim();
  const fieldErrors: ValidationFieldErrors = {};

  if (!eventSlug || !getEventBySlug(eventSlug)) {
    fieldErrors.eventSlug = "Invalid event.";
  }

  if (!PHONE_REGEX.test(phone)) {
    fieldErrors.phone = "Enter a valid 10-digit phone number.";
  }

  if (college.length < 2 || college.length > 120) {
    fieldErrors.college = "College name must be 2 to 120 characters.";
  }

  let resolvedTeamName: string | null = null;

  if (isEsportsEvent(eventSlug)) {
    if (inGameName.length < 2 || inGameName.length > 60) {
      fieldErrors.inGameName = "In-game name must be 2 to 60 characters.";
    }

    if (eventSlug === "valorant") {
      if (!RIOT_ID_REGEX.test(inGameId) || inGameId.length > 60) {
        fieldErrors.inGameId = "Enter a valid Riot ID (e.g. Name#TAG).";
      }
    } else if (inGameId.length < 2 || inGameId.length > 60) {
      fieldErrors.inGameId = "BGMI ID must be 2 to 60 characters.";
    }

    if (!fieldErrors.inGameName && !fieldErrors.inGameId) {
      const combined = `${inGameName} · ${inGameId}`;
      if (combined.length > 120) {
        fieldErrors.inGameId = "Combined in-game details exceed 120 characters.";
      } else {
        resolvedTeamName = combined;
      }
    }
  } else if (optionalTeam.length > 0) {
    if (optionalTeam.length < 2 || optionalTeam.length > 120) {
      fieldErrors.teamName = "Team name must be 2 to 120 characters.";
    } else {
      resolvedTeamName = optionalTeam;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return {
    data: {
      eventSlug,
      phone,
      college,
      teamName: resolvedTeamName,
    },
  };
}

export function validateAccommodationInput(raw: {
  phone: string;
  college: string;
  checkIn: string;
  checkOut: string;
  notes?: string;
}): { data?: ValidatedAccommodation; fieldErrors?: ValidationFieldErrors } {
  const phone = raw.phone.trim();
  const college = raw.college.trim();
  const checkIn = raw.checkIn.trim();
  const checkOut = raw.checkOut.trim();
  const notes = (raw.notes ?? "").trim();
  const fieldErrors: ValidationFieldErrors = {};

  if (!PHONE_REGEX.test(phone)) {
    fieldErrors.phone = "Enter a valid 10-digit phone number.";
  }

  if (college.length < 2 || college.length > 120) {
    fieldErrors.college = "College name must be 2 to 120 characters.";
  }

  const checkInValid = isValidIsoDate(checkIn);
  const checkOutValid = isValidIsoDate(checkOut);

  if (!checkInValid) {
    fieldErrors.checkIn = "Enter a valid check-in date.";
  }

  if (!checkOutValid) {
    fieldErrors.checkOut = "Enter a valid check-out date.";
  }

  if (checkInValid && checkOutValid && checkOut < checkIn) {
    fieldErrors.checkOut = "Check-out date cannot be before check-in date.";
  }

  if (notes.length > 500) {
    fieldErrors.notes = "Notes must be 500 characters or fewer.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return {
    data: {
      phone,
      college,
      checkIn,
      checkOut,
      notes: notes.length > 0 ? notes : null,
    },
  };
}
