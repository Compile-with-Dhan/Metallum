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

export interface AdminEventCount {
  slug: string;
  name: string;
  count: number;
}

export interface AdminEnvHealthItem {
  key: string;
  present: boolean;
  note?: "weak-secret" | "strong-secret";
}

export interface AdminDashboardData {
  adminEmail: string;
  serviceConfigured: boolean;
  dbConnected: boolean;
  metrics: {
    profilesCount: number;
    registrationsCount: number;
    accommodationCount: number;
    pendingAccommodationCount: number;
  };
  eventCounts: AdminEventCount[];
  registrations: AdminRegistrationRow[];
  accommodations: AdminAccommodationRow[];
  auditLogs: AdminAuditLogRow[];
  health: AdminEnvHealthItem[];
}
