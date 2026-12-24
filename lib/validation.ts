import type { TeamRole } from "@/lib/admin-types";
import type { TaskPriority } from "@/lib/workspace-types";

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
  departmentSlugs?: string;
  eventSlugs?: string;
}

export interface ValidatedAdminAccess {
  email: string;
  role: TeamRole;
  note: string | null;
  departmentSlugs: string[];
  eventSlugs: string[];
}

export interface WorkDepartmentFieldErrors {
  name?: string;
  slug?: string;
  description?: string;
  sortOrder?: string;
}

export interface ValidatedWorkDepartment {
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
}

export interface StartWorkFieldErrors {
  departmentSlug?: string;
  eventSlug?: string;
  taskId?: string;
  scope?: string;
}

export interface ValidatedStartWork {
  departmentSlug: string | null;
  eventSlug: string | null;
  taskId: string | null;
}

export interface StopWorkFieldErrors {
  sessionId?: string;
  workSummary?: string;
  proofLabel?: string;
  proofUrl?: string;
}

export interface ValidatedStopWork {
  sessionId: string;
  workSummary: string;
  proofLabel: string | null;
  proofUrl: string | null;
}

export interface CreateTaskFieldErrors {
  title?: string;
  description?: string;
  departmentSlug?: string;
  eventSlug?: string;
  assignedToEmail?: string;
  priority?: string;
  dueAt?: string;
  scope?: string;
}

export interface ValidatedCreateTask {
  title: string;
  description: string;
  departmentSlug: string | null;
  eventSlug: string | null;
  assignedToEmail: string;
  priority: TaskPriority;
  dueAt: string | null;
}

export interface ReviewSessionFieldErrors {
  sessionId?: string;
  decision?: string;
  reviewNote?: string;
}

export interface ValidatedReviewSession {
  sessionId: string;
  decision: "approved" | "changes_requested";
  reviewNote: string | null;
}

export interface ValidatedMerchSection {
  intro: string;
  noteHeading: string;
  noteText: string;
  items: Array<{
    slug: string;
    name: string;
    edition: string;
    summary: string;
    image: string;
    imageAlt: string;
    price: string;
    status: string;
    specs: Array<{ label: string; value: string }>;
  }>;
}

export interface ValidatedAccommodationSection {
  heading: string;
  intro: string;
  formPlaceholderHeading: string;
  formPlaceholderText: string;
  signInPrompt: string;
  details: Array<{ label: string; value: string }>;
}

export interface ValidatedSponsorsSection {
  intro: string;
  emptyMessage: string;
  contactEmail: string;
  brochureLink: string;
  brochureTba: string;
  items: Array<{
    name: string;
    tier: string;
    website: string;
    logoPath: string;
    permitted: boolean;
  }>;
}

export interface ValidatedTeamSection {
  intro: string;
  members: Array<{
    name: string;
    role: string;
    group: "Faculty Coordinators" | "Student Team";
    photoPath: string;
    linkedin: string;
    consentToPublish: boolean;
  }>;
}

const PHONE_REGEX = /^[0-9]{10}$/;
const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const RIOT_ID_REGEX = /^[^#]{1,48}#[A-Za-z0-9]{2,10}$/;
const EVENT_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DEPARTMENT_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const QUEST_CODE_REGEX = /^[A-Z0-9-]{1,16}$/;
const CONTROL_CHAR_REGEX = /[\u0000-\u001f\u007f]/;
const MULTILINE_CONTROL_CHAR_REGEX = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
const ADMIN_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value.trim());
}

export function normalizeAdminEmail(rawEmail: string): string {
  return rawEmail.trim().toLowerCase();
}

export function isValidDepartmentSlug(slug: string): boolean {
  return (
    slug.length > 0 && slug.length <= 60 && DEPARTMENT_SLUG_REGEX.test(slug)
  );
}

export function slugifyDepartmentName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function validateDepartmentInput(raw: {
  name: string;
  slug: string;
  description: string;
  sortOrder: string;
}): {
  data?: ValidatedWorkDepartment;
  fieldErrors?: WorkDepartmentFieldErrors;
} {
  const name = raw.name.trim();
  const rawSlug = raw.slug.trim().toLowerCase();
  const slug = rawSlug || slugifyDepartmentName(name);
  const description = raw.description.trim();
  const sortOrderStr = raw.sortOrder.trim();
  const parsedSort = sortOrderStr === "" ? 100 : Number(sortOrderStr);
  const fieldErrors: WorkDepartmentFieldErrors = {};

  if (name.length < 2 || name.length > 80 || CONTROL_CHAR_REGEX.test(name)) {
    fieldErrors.name = "Department name must be 2 to 80 characters.";
  }

  if (!isValidDepartmentSlug(slug)) {
    fieldErrors.slug =
      "Slug must be lowercase letters, numbers, and single hyphens (max 60 chars).";
  }

  if (description.length > 240 || CONTROL_CHAR_REGEX.test(description)) {
    fieldErrors.description = "Description must be 240 characters or fewer.";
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
      name,
      description,
      sortOrder: parsedSort,
    },
  };
}

function normalizeValidatedSlugList(
  rawList: string[] | undefined,
  validator: (value: string) => boolean
): { values: string[]; invalid: boolean } {
  if (!Array.isArray(rawList) || rawList.length === 0) {
    return { values: [], invalid: false };
  }

  const unique = new Set<string>();
  for (const item of rawList) {
    const normalized = typeof item === "string" ? item.trim().toLowerCase() : "";
    if (!normalized) {
      continue;
    }
    if (!validator(normalized)) {
      return { values: [], invalid: true };
    }
    unique.add(normalized);
  }

  if (unique.size > 30) {
    return { values: [], invalid: true };
  }

  return { values: Array.from(unique), invalid: false };
}

export function validateAdminAccessInput(raw: {
  email: string;
  role: string;
  note?: string;
  departmentSlugs?: string[];
  eventSlugs?: string[];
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

  if (
    role !== "senior_admin" &&
    role !== "admin" &&
    role !== "team_head" &&
    role !== "team_member"
  ) {
    fieldErrors.role =
      "Role must be Senior Admin, Admin, Team Head, or Team Member.";
  }

  if (note.length > 120 || CONTROL_CHAR_REGEX.test(note)) {
    fieldErrors.note = "Note must be 120 characters or fewer.";
  }

  const deptCheck = normalizeValidatedSlugList(
    raw.departmentSlugs,
    isValidDepartmentSlug
  );
  if (deptCheck.invalid) {
    fieldErrors.departmentSlugs = "One or more selected departments are invalid.";
  }

  const eventCheck = normalizeValidatedSlugList(
    raw.eventSlugs,
    isValidEventSlug
  );
  if (eventCheck.invalid) {
    fieldErrors.eventSlugs = "One or more selected events are invalid.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const typedRole = role as TeamRole;
  const scoped = typedRole === "team_head" || typedRole === "team_member";

  return {
    data: {
      email,
      role: typedRole,
      note: note.length > 0 ? note : null,
      departmentSlugs: scoped ? deptCheck.values : [],
      eventSlugs: scoped ? eventCheck.values : [],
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

export function getBrochureDownloadUrl(url: string): string | null {
  if (!url) {
    return null;
  }
  if (url.startsWith("/")) {
    return !url.startsWith("//") && !url.includes("..") ? url : null;
  }
  try {
    const parsed = new URL(url);
    if (
      parsed.protocol === "https:" &&
      parsed.hostname === "drive.google.com"
    ) {
      const match = /^\/file\/d\/([a-zA-Z0-9_-]+)/.exec(parsed.pathname);
      if (match) {
        return `https://drive.google.com/uc?export=download&id=${match[1]}`;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function isSafeBrochureUrl(value: string): boolean {
  if (!value) {
    return true;
  }
  if (value.length > 500 || CONTROL_CHAR_REGEX.test(value)) {
    return false;
  }
  if (value.startsWith("/")) {
    return !value.startsWith("//") && !value.includes("..");
  }
  return isSafeExternalHttpsUrl(value);
}

export function isSafeExternalHttpsUrl(value: string): boolean {
  if (!value) {
    return true;
  }
  if (value.length > 500 || CONTROL_CHAR_REGEX.test(value)) {
    return false;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function isPrivateOrLocalHostname(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/^\[|\]$/g, "");
  if (
    !host ||
    host === "localhost" ||
    host === "::1" ||
    host === "0.0.0.0" ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".localhost")
  ) {
    return true;
  }

  if (host.startsWith("127.") || host.startsWith("10.") || host.startsWith("192.168.") || host.startsWith("169.254.")) {
    return true;
  }

  const match172 = /^172\.(\d{1,3})\./.exec(host);
  if (match172) {
    const secondOctet = Number(match172[1]);
    if (secondOctet >= 16 && secondOctet <= 31) {
      return true;
    }
  }

  return false;
}

export function isSafeProofHttpsUrl(value: string): boolean {
  if (!value || value.length > 500 || CONTROL_CHAR_REGEX.test(value)) {
    return false;
  }
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:") {
      return false;
    }
    if (!parsed.hostname || !parsed.hostname.includes(".")) {
      return false;
    }
    return !isPrivateOrLocalHostname(parsed.hostname);
  } catch {
    return false;
  }
}

export function validateStartWorkInput(raw: {
  departmentSlug?: string;
  eventSlug?: string;
  taskId?: string;
}): { data?: ValidatedStartWork; fieldErrors?: StartWorkFieldErrors } {
  const departmentSlug = (raw.departmentSlug ?? "").trim().toLowerCase();
  const eventSlug = (raw.eventSlug ?? "").trim().toLowerCase();
  const taskId = (raw.taskId ?? "").trim();
  const fieldErrors: StartWorkFieldErrors = {};

  if (departmentSlug && !isValidDepartmentSlug(departmentSlug)) {
    fieldErrors.departmentSlug = "Invalid department selection.";
  }

  if (eventSlug && !isValidEventSlug(eventSlug)) {
    fieldErrors.eventSlug = "Invalid event selection.";
  }

  if (taskId && !isValidUuid(taskId)) {
    fieldErrors.taskId = "Invalid task selection.";
  }

  if (!departmentSlug && !eventSlug && !taskId) {
    fieldErrors.scope =
      "Select at least one department, event, or assigned task before starting.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return {
    data: {
      departmentSlug: departmentSlug || null,
      eventSlug: eventSlug || null,
      taskId: taskId || null,
    },
  };
}

export function validateStopWorkInput(raw: {
  sessionId: string;
  workSummary: string;
  proofLabel?: string;
  proofUrl?: string;
}): { data?: ValidatedStopWork; fieldErrors?: StopWorkFieldErrors } {
  const sessionId = raw.sessionId.trim();
  const workSummary = raw.workSummary.trim();
  const proofLabel = (raw.proofLabel ?? "").trim();
  const proofUrl = (raw.proofUrl ?? "").trim();
  const fieldErrors: StopWorkFieldErrors = {};

  if (!isValidUuid(sessionId)) {
    fieldErrors.sessionId = "Invalid active work session.";
  }

  if (
    workSummary.length < 10 ||
    workSummary.length > 2000 ||
    MULTILINE_CONTROL_CHAR_REGEX.test(workSummary)
  ) {
    fieldErrors.workSummary =
      "Work summary must be 10 to 2000 characters with valid text.";
  }

  if (proofLabel.length > 0) {
    if (
      proofLabel.length < 2 ||
      proofLabel.length > 120 ||
      CONTROL_CHAR_REGEX.test(proofLabel)
    ) {
      fieldErrors.proofLabel = "Link label must be 2 to 120 characters.";
    }
  }

  if (proofUrl.length > 0 && !isSafeProofHttpsUrl(proofUrl)) {
    fieldErrors.proofUrl =
      "Provide a valid public https:// URL (e.g. Drive, Figma, Docs, or GitHub).";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return {
    data: {
      sessionId,
      workSummary,
      proofLabel: proofLabel.length > 0 ? proofLabel : null,
      proofUrl: proofUrl.length > 0 ? proofUrl : null,
    },
  };
}

export function validateCreateTaskInput(raw: {
  title: string;
  description?: string;
  departmentSlug?: string;
  eventSlug?: string;
  assignedToEmail: string;
  priority?: string;
  dueAt?: string;
}): { data?: ValidatedCreateTask; fieldErrors?: CreateTaskFieldErrors } {
  const title = raw.title.trim();
  const description = (raw.description ?? "").trim();
  const departmentSlug = (raw.departmentSlug ?? "").trim().toLowerCase();
  const eventSlug = (raw.eventSlug ?? "").trim().toLowerCase();
  const assignedToEmail = normalizeAdminEmail(raw.assignedToEmail);
  const priority = (raw.priority ?? "normal").trim().toLowerCase();
  const dueAtRaw = (raw.dueAt ?? "").trim();
  const fieldErrors: CreateTaskFieldErrors = {};

  if (title.length < 3 || title.length > 160 || CONTROL_CHAR_REGEX.test(title)) {
    fieldErrors.title = "Task title must be 3 to 160 characters.";
  }

  if (
    description.length > 2000 ||
    MULTILINE_CONTROL_CHAR_REGEX.test(description)
  ) {
    fieldErrors.description = "Description must be 2000 characters or fewer.";
  }

  if (departmentSlug && !isValidDepartmentSlug(departmentSlug)) {
    fieldErrors.departmentSlug = "Invalid department selection.";
  }

  if (eventSlug && !isValidEventSlug(eventSlug)) {
    fieldErrors.eventSlug = "Invalid event selection.";
  }

  if (!departmentSlug && !eventSlug) {
    fieldErrors.scope =
      "Select at least one department or event for this task.";
  }

  if (
    assignedToEmail.length < 5 ||
    assignedToEmail.length > 254 ||
    CONTROL_CHAR_REGEX.test(assignedToEmail) ||
    !ADMIN_EMAIL_REGEX.test(assignedToEmail)
  ) {
    fieldErrors.assignedToEmail = "Select a valid team member email.";
  }

  if (
    priority !== "low" &&
    priority !== "normal" &&
    priority !== "high" &&
    priority !== "urgent"
  ) {
    fieldErrors.priority = "Select a valid task priority.";
  }

  let resolvedDueAt: string | null = null;
  if (dueAtRaw) {
    const parsedDue = new Date(dueAtRaw);
    const year = parsedDue.getUTCFullYear();
    if (Number.isNaN(parsedDue.getTime()) || year < 2024 || year > 2035) {
      fieldErrors.dueAt = "Enter a valid deadline date and time.";
    } else {
      resolvedDueAt = parsedDue.toISOString();
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return {
    data: {
      title,
      description,
      departmentSlug: departmentSlug || null,
      eventSlug: eventSlug || null,
      assignedToEmail,
      priority: priority as TaskPriority,
      dueAt: resolvedDueAt,
    },
  };
}

export function validateReviewSessionInput(raw: {
  sessionId: string;
  decision: string;
  reviewNote?: string;
}): { data?: ValidatedReviewSession; fieldErrors?: ReviewSessionFieldErrors } {
  const sessionId = raw.sessionId.trim();
  const decision = raw.decision.trim().toLowerCase();
  const reviewNote = (raw.reviewNote ?? "").trim();
  const fieldErrors: ReviewSessionFieldErrors = {};

  if (!isValidUuid(sessionId)) {
    fieldErrors.sessionId = "Invalid submission session.";
  }

  if (decision !== "approved" && decision !== "changes_requested") {
    fieldErrors.decision = "Review decision must be Approved or Changes Requested.";
  }

  if (
    reviewNote.length > 1000 ||
    MULTILINE_CONTROL_CHAR_REGEX.test(reviewNote)
  ) {
    fieldErrors.reviewNote = "Feedback note must be 1000 characters or fewer.";
  } else if (decision === "changes_requested" && reviewNote.length < 5) {
    fieldErrors.reviewNote =
      "Provide at least 5 characters of feedback when requesting changes.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return {
    data: {
      sessionId,
      decision: decision as "approved" | "changes_requested",
      reviewNote: reviewNote.length > 0 ? reviewNote : null,
    },
  };
}

function asTrimmedString(raw: unknown, maxLen: number, fallback = ""): string {
  if (typeof raw !== "string") {
    return fallback;
  }
  return raw.trim().slice(0, maxLen);
}

export function validateMerchSectionInput(
  raw: unknown
): { data?: ValidatedMerchSection; error?: string } {
  if (!raw || typeof raw !== "object") {
    return { error: "Invalid merch payload." };
  }

  const record = raw as Record<string, unknown>;
  const intro =
    asTrimmedString(record.intro, 400) ||
    "Official Metallum apparel and fest merchandise.";
  const noteHeading =
    asTrimmedString(record.noteHeading, 120) || "Ordering details";
  const noteText = asTrimmedString(record.noteText, 600) || "TBA";

  if (!Array.isArray(record.items) || record.items.length === 0 || record.items.length > 10) {
    return { error: "Merchandise must contain 1 to 10 items." };
  }

  const items: ValidatedMerchSection["items"] = [];
  for (let i = 0; i < record.items.length; i += 1) {
    const entry = record.items[i];
    if (!entry || typeof entry !== "object") {
      return { error: "Invalid merchandise item." };
    }
    const item = entry as Record<string, unknown>;
    const name = asTrimmedString(item.name, 120);
    const edition = asTrimmedString(item.edition, 120) || "Metallum 8.0 Edition";
    const summary = asTrimmedString(item.summary, 320) || "TBA";
    const price = asTrimmedString(item.price, 80) || "TBA";
    const status = asTrimmedString(item.status, 80) || "TBA";
    const image = asTrimmedString(item.image, 500);
    const imageAlt = asTrimmedString(item.imageAlt, 240) || `${name || "Metallum"} merchandise`;
    const rawSlug = asTrimmedString(item.slug, 80).toLowerCase();
    const slug = isValidEventSlug(rawSlug)
      ? rawSlug
      : slugifyEventTitle(name) || `merch-item-${i + 1}`;

    if (name.length < 2) {
      return { error: "Merchandise name must be at least 2 characters." };
    }

    if (image && !isSafePosterUrl(image)) {
      return {
        error: "Merchandise image path must start with / or https://.",
      };
    }

    if (!Array.isArray(item.specs) || item.specs.length > 20) {
      return { error: "Merchandise can have up to 20 specification rows." };
    }

    const specs: Array<{ label: string; value: string }> = [];
    for (const rawSpec of item.specs) {
      if (!rawSpec || typeof rawSpec !== "object") continue;
      const specObj = rawSpec as Record<string, unknown>;
      const label = asTrimmedString(specObj.label, 80);
      const value = asTrimmedString(specObj.value, 240) || "TBA";
      if (!label) continue;
      specs.push({ label, value });
    }

    items.push({
      slug,
      name,
      edition,
      summary,
      image,
      imageAlt,
      price,
      status,
      specs,
    });
  }

  return {
    data: {
      intro,
      noteHeading,
      noteText,
      items,
    },
  };
}

export function validateAccommodationSectionInput(
  raw: unknown
): { data?: ValidatedAccommodationSection; error?: string } {
  if (!raw || typeof raw !== "object") {
    return { error: "Invalid accommodation payload." };
  }

  const record = raw as Record<string, unknown>;
  const heading =
    asTrimmedString(record.heading, 120) || "Accommodation";
  const intro = asTrimmedString(record.intro, 400) || "TBA";
  const formPlaceholderHeading =
    asTrimmedString(record.formPlaceholderHeading, 120) ||
    "Accommodation request";
  const formPlaceholderText =
    asTrimmedString(record.formPlaceholderText, 400) || "TBA";
  const signInPrompt =
    asTrimmedString(record.signInPrompt, 240) ||
    "Sign in with Google to submit an accommodation request.";

  if (!Array.isArray(record.details) || record.details.length === 0 || record.details.length > 20) {
    return { error: "Accommodation must contain 1 to 20 detail rows." };
  }

  const details: Array<{ label: string; value: string }> = [];
  for (const row of record.details) {
    if (!row || typeof row !== "object") continue;
    const obj = row as Record<string, unknown>;
    const label = asTrimmedString(obj.label, 120);
    const value = asTrimmedString(obj.value, 300) || "TBA";
    if (!label) {
      return { error: "Every accommodation row requires a label." };
    }
    details.push({ label, value });
  }

  if (details.length === 0) {
    return { error: "Add at least one accommodation detail row." };
  }

  return {
    data: {
      heading,
      intro,
      formPlaceholderHeading,
      formPlaceholderText,
      signInPrompt,
      details,
    },
  };
}

export function validateSponsorsSectionInput(
  raw: unknown
): { data?: ValidatedSponsorsSection; error?: string } {
  if (!raw || typeof raw !== "object") {
    return { error: "Invalid sponsors payload." };
  }

  const record = raw as Record<string, unknown>;
  const intro =
    asTrimmedString(record.intro, 400) ||
    "Organisations supporting Metallum.";
  const emptyMessage =
    asTrimmedString(record.emptyMessage, 240) || "Sponsors: TBA";
  const contactEmail = asTrimmedString(record.contactEmail, 254) || "TBA";
  const brochureLink = asTrimmedString(record.brochureLink, 500);
  const brochureTba = asTrimmedString(record.brochureTba, 80) || "TBA";

  if (
    contactEmail !== "TBA" &&
    (contactEmail.length < 5 || !ADMIN_EMAIL_REGEX.test(contactEmail))
  ) {
    return { error: "Enter a valid sponsor contact email or TBA." };
  }

  if (!isSafeBrochureUrl(brochureLink)) {
    return {
      error: "Brochure link must start with /brochure/... or https://.",
    };
  }

  if (!Array.isArray(record.items) || record.items.length > 50) {
    return { error: "Up to 50 sponsors are allowed." };
  }

  const items: ValidatedSponsorsSection["items"] = [];
  for (const entry of record.items) {
    if (!entry || typeof entry !== "object") {
      return { error: "Invalid sponsor entry." };
    }
    const s = entry as Record<string, unknown>;
    const name = asTrimmedString(s.name, 120);
    const tier = asTrimmedString(s.tier, 40) || "Silver";
    const website = asTrimmedString(s.website, 500);
    const logoPath = asTrimmedString(s.logoPath, 500);
    const permitted = Boolean(s.permitted);

    if (name.length < 1) {
      return { error: "Every sponsor requires a name." };
    }

    if (website && !isSafeExternalHttpsUrl(website)) {
      return { error: `Website for ${name} must start with https://.` };
    }

    if (logoPath && !isSafePosterUrl(logoPath)) {
      return {
        error: `Logo path for ${name} must start with / or https://.`,
      };
    }

    items.push({
      name,
      tier,
      website,
      logoPath,
      permitted,
    });
  }

  return {
    data: {
      intro,
      emptyMessage,
      contactEmail,
      brochureLink,
      brochureTba,
      items,
    },
  };
}

export function validateTeamSectionInput(
  raw: unknown
): { data?: ValidatedTeamSection; error?: string } {
  if (!raw || typeof raw !== "object") {
    return { error: "Invalid team payload." };
  }

  const record = raw as Record<string, unknown>;
  const intro =
    asTrimmedString(record.intro, 300) ||
    "Faculty coordinators and student organisers behind Metallum.";

  if (!Array.isArray(record.members) || record.members.length > 60) {
    return { error: "Up to 60 team members are allowed." };
  }

  const members: ValidatedTeamSection["members"] = [];
  for (const entry of record.members) {
    if (!entry || typeof entry !== "object") {
      return { error: "Invalid team member entry." };
    }
    const m = entry as Record<string, unknown>;
    const name = asTrimmedString(m.name, 120);
    const role = asTrimmedString(m.role, 120) || "TBA";
    const group =
      m.group === "Faculty Coordinators"
        ? "Faculty Coordinators"
        : "Student Team";
    const photoPath = asTrimmedString(m.photoPath, 500);
    const linkedin = asTrimmedString(m.linkedin, 500);
    const consentToPublish = Boolean(m.consentToPublish);

    if (name.length < 1) {
      return { error: "Every team member requires a name." };
    }

    if (photoPath && !isSafePosterUrl(photoPath)) {
      return {
        error: `Photo path for ${name} must start with / or https://.`,
      };
    }

    if (linkedin && !isSafeExternalHttpsUrl(linkedin)) {
      return {
        error: `LinkedIn URL for ${name} must start with https://.`,
      };
    }

    members.push({
      name,
      role,
      group,
      photoPath,
      linkedin,
      consentToPublish,
    });
  }

  return {
    data: {
      intro,
      members,
    },
  };
}
