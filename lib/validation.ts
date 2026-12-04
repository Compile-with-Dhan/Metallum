import { getEventBySlug } from "@/content/events";

export interface ValidationFieldErrors {
  eventSlug?: string;
  phone?: string;
  college?: string;
  checkIn?: string;
  checkOut?: string;
}

export interface ValidatedRegistration {
  eventSlug: string;
  phone: string;
  college: string;
}

export interface ValidatedAccommodation {
  phone: string;
  college: string;
  checkIn: string;
  checkOut: string;
}

const PHONE_REGEX = /^[0-9]{10}$/;
const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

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
}): { data?: ValidatedRegistration; fieldErrors?: ValidationFieldErrors } {
  const eventSlug = raw.eventSlug.trim();
  const phone = raw.phone.trim();
  const college = raw.college.trim();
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

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return { data: { eventSlug, phone, college } };
}

export function validateAccommodationInput(raw: {
  phone: string;
  college: string;
  checkIn: string;
  checkOut: string;
}): { data?: ValidatedAccommodation; fieldErrors?: ValidationFieldErrors } {
  const phone = raw.phone.trim();
  const college = raw.college.trim();
  const checkIn = raw.checkIn.trim();
  const checkOut = raw.checkOut.trim();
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

  if (checkInValid && checkOutValid && checkOut <= checkIn) {
    fieldErrors.checkOut = "Check-out date must be after check-in date.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return { data: { phone, college, checkIn, checkOut } };
}
