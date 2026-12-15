import type { TeamRole } from "@/lib/admin-types";

export interface WorkspaceContentConfig {
  metadataTitle: string;
  metadataDescription: string;
  bannerCode: string;
  title: string;
  subtitle: string;
  liveSiteLabel: string;
  adminControlLabel: string;
  navLinkLabel: string;
  setupBanner: string;
  authGate: {
    signInHeading: string;
    signInText: string;
    signInButtonLabel: string;
    accessDeniedHeading: string;
    accessDeniedText: string;
    switchAccountLabel: string;
  };
  roleLabels: Record<TeamRole, string>;
  tabs: {
    work: string;
    tasks: string;
    reviews: string;
    presence: string;
  };
  headerCounters: {
    activeTasksLabel: string;
    pendingReviewsLabel: string;
  };
  timer: {
    heading: string;
    statusIdle: string;
    statusWorking: string;
    statusOnBreak: string;
    statusStale: string;
    workClockLabel: string;
    breakClockLabel: string;
    departmentLabel: string;
    departmentNoneOption: string;
    eventLabel: string;
    eventNoneOption: string;
    taskLabel: string;
    taskNoneOption: string;
    startButtonLabel: string;
    startingLabel: string;
    breakButtonLabel: string;
    pausingLabel: string;
    resumeButtonLabel: string;
    resumingLabel: string;
    stopButtonLabel: string;
  };
  stopModal: {
    heading: string;
    subtitle: string;
    workDurationLabel: string;
    breakDurationLabel: string;
    summaryLabel: string;
    summaryPlaceholder: string;
    attachmentsHeading: string;
    attachmentSlotNote: string;
    proofUrlLabel: string;
    proofUrlOptionalLabel: string;
    proofUrlPlaceholder: string;
    proofLabelLabel: string;
    proofLabelPlaceholder: string;
    proofReadyPrefix: string;
    proofRequiredHint: string;
    submitButtonLabel: string;
    submittingLabel: string;
    cancelButtonLabel: string;
    closeAriaLabel: string;
  };
  uploader: {
    allowedFormatsLabel: string;
    limitsLabel: string;
    pickFileLabel: string;
    dropHint: string;
    uploadingLabel: string;
    verifiedBadge: string;
    downloadLabel: string;
    removeLabel: string;
    removingLabel: string;
    limitReachedLabel: string;
  };
  presence: {
    heading: string;
    subtitle: string;
    filters: {
      all: string;
      working: string;
      on_break: string;
      online: string;
      offline: string;
    };
    badges: {
      working: string;
      on_break: string;
      online: string;
      offline: string;
      stale: string;
    };
    lastSeenPrefix: string;
    neverSeenLabel: string;
    refreshLabel: string;
    refreshingLabel: string;
    closeStaleLabel: string;
    confirmCloseStaleLabel: string;
    cancelCloseStaleLabel: string;
    closingStaleLabel: string;
    emptyState: string;
  };
  history: {
    heading: string;
    workTimeLabel: string;
    breakTimeLabel: string;
    proofLinksLabel: string;
    reviewNoteLabel: string;
    noSummaryLabel: string;
    emptyState: string;
    reviewBadges: {
      pending: string;
      approved: string;
      changes_requested: string;
    };
    sessionStatusBadges: {
      submitted: string;
      flagged_stale: string;
    };
  };
  tasks: {
    assignHeading: string;
    assignSubtitle: string;
    assigneeLabel: string;
    assigneeSearchPlaceholder: string;
    assigneePlaceholder: string;
    noAssignees: string;
    titleLabel: string;
    titlePlaceholder: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    departmentLabel: string;
    departmentNoneOption: string;
    eventLabel: string;
    eventNoneOption: string;
    priorityLabel: string;
    dueAtLabel: string;
    createTaskLabel: string;
    creatingTaskLabel: string;
    myTasksHeading: string;
    teamTasksHeading: string;
    loadInTimerLabel: string;
    activeSessionLockNote: string;
    noMyTasks: string;
    noTeamTasks: string;
    duePrefix: string;
    assignedByPrefix: string;
    assignedToPrefix: string;
    deleteLabel: string;
    confirmDeleteLabel: string;
    cancelDeleteLabel: string;
    deletingLabel: string;
    updateStatusLabel: string;
    filters: {
      active: string;
      approved: string;
      all: string;
    };
    searchTeamPlaceholder: string;
    allDepartmentsOption: string;
    allEventsOption: string;
    allStatusOption: string;
    priorities: {
      low: string;
      normal: string;
      high: string;
      urgent: string;
    };
    statuses: {
      todo: string;
      in_progress: string;
      submitted: string;
      approved: string;
      changes_requested: string;
    };
  };
  reviews: {
    heading: string;
    subtitle: string;
    statusFilters: {
      pending: string;
      changes_requested: string;
      approved: string;
      all: string;
    };
    allDepartmentsOption: string;
    allEventsOption: string;
    searchPlaceholder: string;
    noteLabel: string;
    notePlaceholder: string;
    approveLabel: string;
    requestChangesLabel: string;
    savingLabel: string;
    reviewedByPrefix: string;
    linkedTaskPrefix: string;
    staleBadge: string;
    workTimeLabel: string;
    breakTimeLabel: string;
    proofsLabel: string;
    emptyState: string;
  };
  notifications: {
    heading: string;
    markAllReadLabel: string;
    markingAllLabel: string;
    emptyState: string;
    openAriaLabel: string;
    closeAriaLabel: string;
    unreadLabel: string;
    neverTimeLabel: string;
    emailBadges: {
      sent: string;
      skipped: string;
      failed: string;
      pending: string;
    };
    typeBadges: {
      task_assigned: string;
      submission_reviewed: string;
      role_updated: string;
      system: string;
    };
  };
}

export const workspaceContent: WorkspaceContentConfig = {
  metadataTitle: "Metallum 8.0 Team Workspace",
  metadataDescription:
    "Restricted team workspace for Metallum 8.0 work session tracking and live team presence.",
  bannerCode: "METALLUM 8.0 // TEAM WORKSPACE",
  title: "Team Workspace",
  subtitle:
    "Track active work sessions, attach verified work proof, and view live team availability.",
  liveSiteLabel: "Live main page",
  adminControlLabel: "Admin Control",
  navLinkLabel: "Workspace",
  setupBanner:
    "WORK TRACKER TABLES NOT INITIALIZED — Run supabase/schema.sql in Supabase SQL Editor",
  authGate: {
    signInHeading: "Sign in to access Workspace",
    signInText:
      "Sign in with your authorised Google account to open the Metallum team workspace.",
    signInButtonLabel: "Sign in with Google",
    accessDeniedHeading: "Workspace access required",
    accessDeniedText:
      "Your Google account is not yet on the Metallum team roster. Ask a Senior Admin or Admin to add your Gmail inside /admin.",
    switchAccountLabel: "Sign out",
  },
  roleLabels: {
    senior_admin: "Senior Admin",
    admin: "Admin",
    team_head: "Team Head",
    team_member: "Team Member",
  },
  tabs: {
    work: "My Work",
    tasks: "Tasks",
    reviews: "Review Queue",
    presence: "Team Presence",
  },
  headerCounters: {
    activeTasksLabel: "Active Tasks",
    pendingReviewsLabel: "Pending Reviews",
  },
  timer: {
    heading: "Work Session Timer",
    statusIdle: "IDLE",
    statusWorking: "ACTIVE // WORKING",
    statusOnBreak: "ON BREAK",
    statusStale: "STALE > 8H",
    workClockLabel: "ACTIVE WORK TIME",
    breakClockLabel: "BREAK TIME",
    departmentLabel: "Department",
    departmentNoneOption: "No department selected",
    eventLabel: "Event (optional)",
    eventNoneOption: "No event selected",
    taskLabel: "Assigned Task (optional)",
    taskNoneOption: "No specific task",
    startButtonLabel: "Start Work",
    startingLabel: "Starting...",
    breakButtonLabel: "Take Break",
    pausingLabel: "Pausing...",
    resumeButtonLabel: "Resume Work",
    resumingLabel: "Resuming...",
    stopButtonLabel: "Stop & Submit Work",
  },
  stopModal: {
    heading: "Submit Work Session",
    subtitle:
      "Describe what you completed and attach at least one verified file or HTTPS proof link before going offline.",
    workDurationLabel: "Work Time",
    breakDurationLabel: "Break Time",
    summaryLabel: "Work Summary",
    summaryPlaceholder:
      "Summarize deliverables completed, drafts edited, or coordination progress (10 to 2000 chars)...",
    attachmentsHeading: "Proof Files",
    attachmentSlotNote:
      "Attach files directly below (PNG, JPG, WEBP, PDF, DOCX, PPTX, XLSX, TXT — max 4 MB, up to 3 files).",
    proofUrlLabel: "Proof Link (HTTPS)",
    proofUrlOptionalLabel: "Proof Link (Optional — file proof attached)",
    proofUrlPlaceholder: "https://drive.google.com/...",
    proofLabelLabel: "Link Label (optional)",
    proofLabelPlaceholder: "Poster v2 Figma / Outreach Sheet",
    proofReadyPrefix: "PROOF READY",
    proofRequiredHint: "Attach at least 1 verified file or provide an https:// proof link.",
    submitButtonLabel: "Submit & End Session",
    submittingLabel: "Submitting...",
    cancelButtonLabel: "Keep Working",
    closeAriaLabel: "Close submit session dialog",
  },
  uploader: {
    allowedFormatsLabel: "Allowed: PNG, JPG, WEBP, PDF, DOCX, PPTX, XLSX, TXT",
    limitsLabel: "Max 4 MB per file · Up to 3 files",
    pickFileLabel: "+ Choose Proof File",
    dropHint: "Drop a file here or click to browse",
    uploadingLabel: "Inspecting & uploading...",
    verifiedBadge: "VERIFIED",
    downloadLabel: "Download",
    removeLabel: "Remove",
    removingLabel: "Removing...",
    limitReachedLabel: "Maximum of 3 files reached for this session.",
  },
  presence: {
    heading: "Team Presence Board",
    subtitle: "Live 60-second heartbeat status across active team members.",
    filters: {
      all: "All",
      working: "Working",
      on_break: "On Break",
      online: "Online",
      offline: "Offline",
    },
    badges: {
      working: "WORKING",
      on_break: "ON BREAK",
      online: "ONLINE",
      offline: "OFFLINE",
      stale: "STALE > 8H",
    },
    lastSeenPrefix: "Last seen",
    neverSeenLabel: "No heartbeat yet",
    refreshLabel: "Refresh",
    refreshingLabel: "Refreshing...",
    closeStaleLabel: "Close Stale",
    confirmCloseStaleLabel: "Confirm Close",
    cancelCloseStaleLabel: "Keep",
    closingStaleLabel: "Closing...",
    emptyState: "No team members match this filter.",
  },
  history: {
    heading: "Recent Work History",
    workTimeLabel: "Work",
    breakTimeLabel: "Break",
    proofLinksLabel: "Proof",
    reviewNoteLabel: "Coordinator Note",
    noSummaryLabel: "No summary recorded.",
    emptyState:
      "No completed work sessions yet. Start a session above when you begin working.",
    reviewBadges: {
      pending: "Pending Review",
      approved: "Approved",
      changes_requested: "Changes Requested",
    },
    sessionStatusBadges: {
      submitted: "Submitted",
      flagged_stale: "Closed Stale",
    },
  },
  tasks: {
    assignHeading: "Assign New Task",
    assignSubtitle:
      "Assign scoped deliverables to active team members. Recipients receive an instant notification.",
    assigneeLabel: "Assign To",
    assigneeSearchPlaceholder: "Filter team members by name or Gmail...",
    assigneePlaceholder: "Select a team member...",
    noAssignees: "No eligible team members available.",
    titleLabel: "Task Title",
    titlePlaceholder: "Design main stage poster v2",
    descriptionLabel: "Instructions / Brief (optional)",
    descriptionPlaceholder:
      "Add dimensions, target copy, or handoff notes...",
    departmentLabel: "Department",
    departmentNoneOption: "Select department (optional if event chosen)",
    eventLabel: "Event",
    eventNoneOption: "Select event (optional if department chosen)",
    priorityLabel: "Priority",
    dueAtLabel: "Deadline (optional)",
    createTaskLabel: "Assign Task",
    creatingTaskLabel: "Assigning...",
    myTasksHeading: "My Assigned Tasks",
    teamTasksHeading: "Team Tasks Overview",
    loadInTimerLabel: "Load in Timer",
    activeSessionLockNote: "Finish or pause active timer session first",
    noMyTasks: "No tasks matching this filter are currently assigned to you.",
    noTeamTasks: "No team tasks match the current filters.",
    duePrefix: "Due",
    assignedByPrefix: "Assigned by",
    assignedToPrefix: "Assigned to",
    deleteLabel: "Delete",
    confirmDeleteLabel: "Confirm Delete",
    cancelDeleteLabel: "Keep",
    deletingLabel: "Deleting...",
    updateStatusLabel: "Status",
    filters: {
      active: "Active",
      approved: "Approved",
      all: "All",
    },
    searchTeamPlaceholder: "Search task title or assignee Gmail...",
    allDepartmentsOption: "All departments",
    allEventsOption: "All events",
    allStatusOption: "All statuses",
    priorities: {
      low: "Low",
      normal: "Normal",
      high: "High",
      urgent: "Urgent",
    },
    statuses: {
      todo: "To Do",
      in_progress: "In Progress",
      submitted: "Submitted",
      approved: "Approved",
      changes_requested: "Changes Requested",
    },
  },
  reviews: {
    heading: "Submission Review Queue",
    subtitle:
      "Inspect completed work sessions, verify attached proofs, and approve or request revisions.",
    statusFilters: {
      pending: "Pending",
      changes_requested: "Changes Requested",
      approved: "Approved",
      all: "All",
    },
    allDepartmentsOption: "All departments",
    allEventsOption: "All events",
    searchPlaceholder: "Search member name, Gmail, or work summary...",
    noteLabel: "Reviewer Feedback",
    notePlaceholder:
      "Optional note on approval; required (5+ chars) when requesting changes.",
    approveLabel: "Approve",
    requestChangesLabel: "Request Changes",
    savingLabel: "Saving review...",
    reviewedByPrefix: "Reviewed by",
    linkedTaskPrefix: "Task",
    staleBadge: "STALE CLOSED",
    workTimeLabel: "Work",
    breakTimeLabel: "Break",
    proofsLabel: "Proofs",
    emptyState: "No work submissions match these filters.",
  },
  notifications: {
    heading: "Notifications",
    markAllReadLabel: "Mark all read",
    markingAllLabel: "Marking...",
    emptyState: "No notifications yet.",
    openAriaLabel: "Open notifications",
    closeAriaLabel: "Close notifications",
    unreadLabel: "unread",
    neverTimeLabel: "just now",
    emailBadges: {
      sent: "EMAIL SENT",
      skipped: "IN-APP ONLY",
      failed: "EMAIL FAILED",
      pending: "EMAIL QUEUED",
    },
    typeBadges: {
      task_assigned: "TASK",
      submission_reviewed: "REVIEW",
      role_updated: "ACCESS",
      system: "SYSTEM",
    },
  },
};
