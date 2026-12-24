import type { MerchItem } from "@/content/merch";
import type { DetailRow } from "@/content/site";
import type { SponsorItem } from "@/content/sponsors";
import type { TeamMember } from "@/content/team";

export type TeamRole = "senior_admin" | "admin" | "team_head" | "team_member";
export type AdminPanelRole = "senior_admin" | "admin";
export type AdminRole = AdminPanelRole;
export type SiteSectionKey = "merch" | "accommodation" | "sponsors" | "team";

export interface LiveMerchConfig {
  heading: string;
  intro: string;
  priceLabel: string;
  statusLabel: string;
  noteHeading: string;
  noteText: string;
  items: MerchItem[];
}

export interface LiveAccommodationConfig {
  heading: string;
  intro: string;
  details: DetailRow[];
  formPlaceholderHeading: string;
  formPlaceholderText: string;
  signInPrompt: string;
}

export interface LiveSponsorsConfig {
  heading: string;
  intro: string;
  emptyMessage: string;
  pastSponsorsHeading: string;
  pastSponsorsIntro: string;
  pastSponsorsImage: string;
  pastSponsorsImageAlt: string;
  contactHeading: string;
  contactEmailLabel: string;
  contactEmail: string;
  brochureLabel: string;
  brochureLink: string;
  brochureViewLabel: string;
  brochureDownloadLabel: string;
  brochureTba: string;
  items: SponsorItem[];
}

export interface LiveTeamConfig {
  heading: string;
  intro: string;
  linkedinLabel: string;
  members: TeamMember[];
}

export interface LiveSiteSectionsResult {
  tableReady: boolean;
  tableCode: string | null;
  merch: LiveMerchConfig;
  accommodation: LiveAccommodationConfig;
  sponsors: LiveSponsorsConfig;
  team: LiveTeamConfig;
}

export interface AdminRegistrationRow {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  college: string;
  event_slug: string;
  team_name: string | null;
  created_at: string;
}

export interface AdminAccommodationRow {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  college: string;
  check_in: string;
  check_out: string;
  notes: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

export interface AdminAuditLogRow {
  id: number;
  admin_email: string;
  action: string;
  target: string | null;
  created_at: string;
}

export interface WorkDepartmentRow {
  slug: string;
  name: string;
  description: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  taskCount: number;
}

export interface WorkDepartmentsLoadResult {
  tableReady: boolean;
  tableCode: string | null;
  departments: WorkDepartmentRow[];
}

export interface ProfileDirectoryEntry {
  id: string;
  email: string;
  full_name: string | null;
  last_seen_at: string | null;
}

export interface AdminAccessRecord {
  email: string;
  role: TeamRole;
  department_slugs: string[];
  event_slugs: string[];
  added_by: string;
  note: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminAccessLoadResult {
  tableReady: boolean;
  tableCode: string | null;
  seniorAdminEnvEmails: string[];
  entries: AdminAccessRecord[];
  profiles: ProfileDirectoryEntry[];
}

export interface AdminEventCount {
  slug: string;
  name: string;
  count: number;
}

export interface AdminManagedEventRow {
  slug: string;
  quest_code: string;
  title: string;
  category: "main" | "pre";
  tagline: string;
  description: string;
  event_date: string;
  venue: string;
  prize: string;
  fee: string;
  team_size: string;
  poster_url: string | null;
  rules: string[];
  is_active: boolean;
  sort_order: number;
  registrationCount: number;
}

export interface AdminEventsLoadResult {
  tableReady: boolean;
  tableCode: string | null;
  events: AdminManagedEventRow[];
}

export interface AdminEnvHealthItem {
  key: string;
  present: boolean;
  note?: "weak-secret" | "strong-secret";
}

export interface AdminDashboardData {
  adminEmail: string;
  adminRole: AdminRole;
  isEnvOwner: boolean;
  supabaseHost: string | null;
  serviceConfigured: boolean;
  dbConnected: boolean;
  dbLatencyMs: number | null;
  dbDiagnostic: string | null;
  eventsTableReady: boolean;
  eventsRowCount: number | null;
  eventsTableDiagnostic: string | null;
  siteSectionsTableReady: boolean;
  siteSectionsTableCode: string | null;
  workDepartmentsReady: boolean;
  workDepartmentsCode: string | null;
  workTablesReady: boolean;
  workTablesDiagnostic: string | null;
  workTasksTableReady: boolean;
  workSessionsTableReady: boolean;
  workSubmissionsTableReady: boolean;
  notificationsTableReady: boolean;
  workProofsBucketReady: boolean;
  workProofsBucketDiagnostic: string | null;
  metrics: {
    profilesCount: number;
    registrationsCount: number;
    accommodationCount: number;
    pendingAccommodationCount: number;
    pendingWorkReviewsCount: number;
  };
  eventCounts: AdminEventCount[];
  registrations: AdminRegistrationRow[];
  accommodations: AdminAccommodationRow[];
  auditLogs: AdminAuditLogRow[];
  health: AdminEnvHealthItem[];
}
