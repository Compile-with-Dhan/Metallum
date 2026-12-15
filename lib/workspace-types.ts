import type { ResolvedWorkspaceSession } from "@/lib/admin-session";
import type { TeamRole } from "@/lib/admin-types";

export interface WorkspaceDepartmentOption {
  slug: string;
  name: string;
}

export interface WorkspaceEventOption {
  slug: string;
  title: string;
  quest_code: string;
}

export type TaskPriority = "low" | "normal" | "high" | "urgent";
export type TaskStatus =
  | "todo"
  | "in_progress"
  | "submitted"
  | "approved"
  | "changes_requested";

export interface WorkspaceTaskBrief {
  id: string;
  title: string;
  department_slug: string | null;
  event_slug: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  due_at: string | null;
}

export interface WorkspaceTaskRecord extends WorkspaceTaskBrief {
  description: string;
  assigned_to_email: string;
  assigned_to_name: string | null;
  assigned_to_user_id: string | null;
  assigned_by_email: string;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceSubmissionItem {
  id: string;
  kind: "file" | "link";
  file_name: string;
  external_url: string | null;
  file_size_bytes: number | null;
  mime_type: string | null;
  created_at: string;
}

export interface WorkspaceSessionRecord {
  id: string;
  user_id: string;
  user_email: string;
  task_id: string | null;
  department_slug: string | null;
  event_slug: string | null;
  status: "active" | "on_break" | "submitted" | "flagged_stale";
  started_at: string;
  last_resumed_at: string | null;
  paused_at: string | null;
  ended_at: string | null;
  accumulated_seconds: number;
  total_break_seconds: number;
  work_summary: string | null;
  review_status: "pending" | "approved" | "changes_requested";
  review_note: string | null;
  submissions: WorkspaceSubmissionItem[];
}

export interface ReviewQueueSessionRecord extends WorkspaceSessionRecord {
  member_name: string;
  member_role: TeamRole;
  task_title: string | null;
  reviewed_by: string | null;
}

export type PresenceState = "working" | "on_break" | "online" | "offline";

export interface TeamPresenceActiveSession {
  id: string;
  started_at: string;
  last_resumed_at: string | null;
  paused_at: string | null;
  accumulated_seconds: number;
  department_slug: string | null;
  event_slug: string | null;
  status: "active" | "on_break";
  isStale: boolean;
}

export interface TeamPresenceMember {
  email: string;
  fullName: string | null;
  role: TeamRole;
  departmentSlugs: string[];
  eventSlugs: string[];
  presenceState: PresenceState;
  lastSeenAt: string | null;
  activeSession: TeamPresenceActiveSession | null;
}

export interface AssignableMemberOption {
  email: string;
  fullName: string | null;
  userId: string | null;
  role: TeamRole;
  departmentSlugs: string[];
  eventSlugs: string[];
  presenceState: PresenceState;
}

export interface SelectedTaskPreset {
  taskId: string;
  departmentSlug: string | null;
  eventSlug: string | null;
}

export type NotificationType =
  | "task_assigned"
  | "submission_reviewed"
  | "role_updated"
  | "system";

export type NotificationEmailStatus = "pending" | "sent" | "skipped" | "failed";

export interface WorkspaceNotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  link_path: string;
  is_read: boolean;
  email_status: NotificationEmailStatus;
  created_at: string;
}

export interface WorkspaceDashboardData {
  session: ResolvedWorkspaceSession;
  serverNowIso: string;
  departments: WorkspaceDepartmentOption[];
  events: WorkspaceEventOption[];
  openSession: WorkspaceSessionRecord | null;
  assignedTasks: WorkspaceTaskBrief[];
  myTasks: WorkspaceTaskRecord[];
  manageableTasks: WorkspaceTaskRecord[];
  recentSessions: WorkspaceSessionRecord[];
  reviewQueue: ReviewQueueSessionRecord[];
  presenceMembers: TeamPresenceMember[];
  assignableMembers: AssignableMemberOption[];
  pendingReviewCount: number;
  notifications: {
    unreadCount: number;
    items: WorkspaceNotificationItem[];
  };
  tablesReady: boolean;
  tablesCode: string | null;
}
