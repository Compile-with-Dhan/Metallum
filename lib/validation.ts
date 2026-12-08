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

export interface AdminEventFieldErrors {
  title?: string;
  slug?: string;
  questCode?: string;
  category?: string;
  tagline?: string;
  description?: string;
  eventDate?: string;
  venue?: string;
  prize?: string;
  fee?: string;
  teamSize?: string;
  posterUrl?: string;
  rules?: string;
  sortOrder?: string;
}

export interface ValidatedAdminEvent {
  slug: string;
  questCode: string;
  title: string;
  category: "main" | "pre";
  tagline: string;
  description: string;
  eventDate: string;
  venue: string;
  prize: string;
  fee: string;
  teamSize: string;
  posterUrl: string | null;
  rules: string[];
  sortOrder: number;
}

export interface AdminAccessFieldErrors {
  email?: string;
  role?: string;
  note?: string;
}

export interface ValidatedAdminAccess {
  email: string;
  role: "admin" | "coordinator";
  note: string | null;
}

const PHONE_REGEX = /^[0-9]{10}$/;
const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const RIOT_ID_REGEX = /^[^#]{1,48}#[A-Za-z0-9]{2,10}$/;
const EVENT_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const QUEST_CODE_REGEX = /^[A-Z0-9-]{1,16}$/;
const CONTROL_CHAR_REGEX = /[\u0000-\u001f\u007f]/;
const ADMIN_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeAdminEmail(rawEmail: string): string {
  return rawEmail.trim().toLowerCase();
}

export function validateAdminAccessInput(raw: {
  email: string;
  role: string;
  note?: string;
}): { data?: ValidatedAdminAccess; fieldErrors?: AdminAccessFieldErrors } {
  const email = normalizeAdminEmail(raw.email);
  const role = raw.role.trim().toLowerCase();
  const note = (raw.note ?? "").trim();
  const fieldErrors: AdminAccessFieldErrors = {};

  if (
    email.length < 5 ||
    email.length > 254 ||
    CONTROL_CHAR_REGEX.test(email) ||
    !ADMIN_EMAIL_REGEX.test(email)
  ) {
    fieldErrors.email = "Enter a valid Google email address (5 to 254 chars).";
  }

  if (role !== "admin" && role !== "coordinator") {
    fieldErrors.role = "Role must be admin or coordinator.";
  }

  if (note.length > 120 || CONTROL_CHAR_REGEX.test(note)) {
    fieldErrors.note = "Note must be 120 characters or fewer.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return {
    data: {
      email,
      role: role as "admin" | "coordinator",
      note: note.length > 0 ? note : null,
    },
  };
}

export function isEsportsEvent(slug: string): boolean {
  return slug === "bgmi" || slug === "valorant";
}

export function isValidEventSlug(slug: string): boolean {
  return slug.length > 0 && slug.length <= 80 && EVENT_SLUG_REGEX.test(slug);
}

export function slugifyEventTitle(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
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
  const eventSlug = raw.eventSlug.trim().toLowerCase();
  const phone = raw.phone.trim();
  const college = raw.college.trim();
  const inGameName = (raw.inGameName ?? "").trim();
  const inGameId = (raw.inGameId ?? "").trim();
  const optionalTeam = (raw.teamName ?? "").trim();
  const fieldErrors: ValidationFieldErrors = {};

  if (!isValidEventSlug(eventSlug)) {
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

function isSafePosterUrl(value: string): boolean {
  if (!value || value.length > 500 || CONTROL_CHAR_REGEX.test(value)) {
    return false;
  }
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) {
    return true;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateAdminEventInput(raw: {
  title: string;
  slug: string;
  questCode: string;
  category: string;
  tagline: string;
  description: string;
  eventDate: string;
  venue: string;
  prize: string;
  fee: string;
  teamSize: string;
  posterUrl: string;
  rules: string;
  sortOrder: string;
}): { data?: ValidatedAdminEvent; fieldErrors?: AdminEventFieldErrors } {
  const title = raw.title.trim();
  const rawSlug = raw.slug.trim().toLowerCase();
  const slug = rawSlug || slugifyEventTitle(title);
  const questCode = raw.questCode.trim().toUpperCase();
  const category = raw.category.trim().toLowerCase();
  const tagline = raw.tagline.trim() || "TBA";
  const description = raw.description.trim() || "TBA";
  const eventDate = raw.eventDate.trim() || "TBA";
  const venue = raw.venue.trim() || "TBA";
  const prize = raw.prize.trim() || "TBA";
  const fee = raw.fee.trim() || "TBA";
  const teamSize = raw.teamSize.trim() || "TBA";
  const posterUrlRaw = raw.posterUrl.trim();
  const rulesList = raw.rules
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const sortOrderStr = raw.sortOrder.trim();
  const parsedSort = sortOrderStr === "" ? 100 : Number(sortOrderStr);

  const fieldErrors: AdminEventFieldErrors = {};

  if (title.length < 2 || title.length > 120) {
    fieldErrors.title = "Title must be 2 to 120 characters.";
  }

  if (!isValidEventSlug(slug)) {
    fieldErrors.slug =
      "Slug must be lowercase letters, numbers, and single hyphens (max 80 chars).";
  }

  if (!QUEST_CODE_REGEX.test(questCode)) {
    fieldErrors.questCode =
      "Quest code must be 1 to 16 characters (A-Z, 0-9, hyphen).";
  }

  if (category !== "main" && category !== "pre") {
    fieldErrors.category = "Select Main Quest or Side Quest.";
  }

  if (tagline.length > 240) {
    fieldErrors.tagline = "Tagline must be 240 characters or fewer.";
  }

  if (description.length > 3000) {
    fieldErrors.description = "Description must be 3000 characters or fewer.";
  }

  if (eventDate.length > 160) {
    fieldErrors.eventDate = "Date must be 160 characters or fewer.";
  }

  if (venue.length > 160) {
    fieldErrors.venue = "Venue must be 160 characters or fewer.";
  }

  if (prize.length > 160) {
    fieldErrors.prize = "Prize must be 160 characters or fewer.";
  }

  if (fee.length > 160) {
    fieldErrors.fee = "Fee must be 160 characters or fewer.";
  }

  if (teamSize.length > 160) {
    fieldErrors.teamSize = "Team size must be 160 characters or fewer.";
  }

  if (posterUrlRaw && !isSafePosterUrl(posterUrlRaw)) {
    fieldErrors.posterUrl =
      "Poster must start with / (e.g. /images/...) or https://.";
  }

  if (rulesList.length > 30 || rulesList.some((line) => line.length > 300)) {
    fieldErrors.rules = "Up to 30 rules, each 300 characters or fewer.";
  }

  if (
    !Number.isInteger(parsedSort) ||
    parsedSort < 0 ||
    parsedSort > 9999
  ) {
    fieldErrors.sortOrder = "Sort order must be a whole number from 0 to 9999.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return {
    data: {
      slug,
      questCode,
      title,
      category: category as "main" | "pre",
      tagline,
      description,
      eventDate,
      venue,
      prize,
      fee,
      teamSize,
      posterUrl: posterUrlRaw || null,
      rules: rulesList.length > 0 ? rulesList : ["TBA"],
      sortOrder: parsedSort,
    },
  };
}
