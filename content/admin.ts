export interface AdminContentConfig {
  adminSignOut: string;
  adminLogin: {
    title: string;
    description: string;
    googleStepHeading: string;
    googleStepText: string;
    accessDeniedTitle: string;
    accessDeniedText: string;
    passcodeStepHeading: string;
    passcodeStepText: string;
    signedInEmailLabel: string;
    switchAccountLabel: string;
    idLabel: string;
    passwordLabel: string;
    passcodeLabel: string;
    showPasswordLabel: string;
    hidePasswordLabel: string;
    submitLabel: string;
    submittingLabel: string;
    signedInHeading: string;
    signedInText: string;
    goHomeLabel: string;
  };
  adminControl: {
    metadataTitle: string;
    metadataDescription: string;
    bannerCode: string;
    title: string;
    subtitle: string;
    liveSiteLabel: string;
    labSandboxLabel: string;
    serviceKeyMissingNotice: string;
    metrics: {
      profilesLabel: string;
      registrationsLabel: string;
      accommodationLabel: string;
      pendingAccommodationLabel: string;
    };
    registrationsHeading: string;
    searchPlaceholder: string;
    allEventsOption: string;
    exportCsvLabel: string;
    noRegistrations: string;
    accommodationHeading: string;
    allStatusOption: string;
    noAccommodation: string;
    updateStatusLabel: string;
    updatingStatusLabel: string;
    deleteEntryLabel: string;
    confirmDeleteLabel: string;
    cancelDeleteLabel: string;
    deletingLabel: string;
    auditHeading: string;
    noAuditLogs: string;
    healthHeading: string;
    supabaseHostLabel: string;
    dbStatusLabel: string;
    eventsTableStatusLabel: string;
    eventsReadySuffix: string;
    eventsMissingLabel: string;
    siteSectionsTableStatusLabel: string;
    adminAccessTableStatusLabel: string;
    readyLabel: string;
    missingTableLabel: string;
    okLabel: string;
    missingLabel: string;
    weakSecretLabel: string;
    connectedLabel: string;
    unreachableLabel: string;
    headers: {
      participant: string;
      email: string;
      college: string;
      phone: string;
      event: string;
      esports: string;
      notes: string;
      dates: string;
      status: string;
      submitted: string;
      action: string;
      adminEmail: string;
      auditAction: string;
      auditTarget: string;
    };
    eventsManager: {
      heading: string;
      notInitializedBanner: string;
      readOnlyBadge: string;
      addToggleLabel: string;
      closeFormLabel: string;
      createSubmitLabel: string;
      updateSubmitLabel: string;
      savingLabel: string;
      editLabel: string;
      cancelEditLabel: string;
      archiveLabel: string;
      restoreLabel: string;
      deleteLabel: string;
      confirmDeleteLabel: string;
      cancelDeleteLabel: string;
      activeBadge: string;
      archivedBadge: string;
      registrationsSuffix: string;
      deleteBlockedHint: string;
      noEvents: string;
      fields: {
        title: string;
        slug: string;
        questCode: string;
        category: string;
        mainCategoryOption: string;
        preCategoryOption: string;
        tagline: string;
        eventDate: string;
        venue: string;
        prize: string;
        fee: string;
        teamSize: string;
        posterUrl: string;
        sortOrder: string;
        description: string;
        rules: string;
      };
    };
    accessManager: {
      heading: string;
      accessLevelPrefix: string;
      setupBanner: string;
      emailLabel: string;
      emailPlaceholder: string;
      roleLabel: string;
      adminRoleOption: string;
      coordinatorRoleOption: string;
      noteLabel: string;
      notePlaceholder: string;
      grantButtonLabel: string;
      grantingLabel: string;
      ownerEnvBadge: string;
      activeBadge: string;
      revokedBadge: string;
      addedByPrefix: string;
      revokeLabel: string;
      restoreLabel: string;
      removeLabel: string;
      confirmRemoveLabel: string;
      cancelRemoveLabel: string;
      noEntries: string;
    };
    siteSectionsManager: {
      heading: string;
      notInitializedBanner: string;
      tabs: {
        merch: string;
        accommodation: string;
        sponsors: string;
        team: string;
      };
      savingLabel: string;
      saveMerchLabel: string;
      saveAccommodationLabel: string;
      saveSponsorsLabel: string;
      saveTeamLabel: string;
      addItemLabel: string;
      removeLabel: string;
      addSpecLabel: string;
      merchFields: {
        intro: string;
        noteHeading: string;
        noteText: string;
        title: string;
        edition: string;
        price: string;
        status: string;
        image: string;
        summary: string;
        specsHeading: string;
        specLabelPlaceholder: string;
        specValuePlaceholder: string;
      };
      accommodationFields: {
        heading: string;
        intro: string;
        formHeading: string;
        formText: string;
        signInPrompt: string;
        detailsHeading: string;
        detailLabelPlaceholder: string;
        detailValuePlaceholder: string;
      };
      sponsorsFields: {
        intro: string;
        emptyMessage: string;
        contactEmail: string;
        brochureLink: string;
        brochureTba: string;
        itemsHeading: string;
        name: string;
        tier: string;
        websiteUrl: string;
        logoPath: string;
        permittedLabel: string;
      };
      teamFields: {
        intro: string;
        membersHeading: string;
        name: string;
        role: string;
        group: string;
        photoPath: string;
        linkedinUrl: string;
        consentLabel: string;
      };
    };
  };
}

export const adminContent: AdminContentConfig = {
  adminSignOut: "Admin sign out",
  adminLogin: {
    title: "Admin access",
    description:
      "Two-layer organiser authentication: verified Google account plus secondary admin passcode.",
    googleStepHeading: "Step 1: Sign in with Google",
    googleStepText:
      "Sign in with an allowlisted organiser Google account to continue.",
    accessDeniedTitle: "Access denied",
    accessDeniedText:
      "This Google account is not authorised to access admin controls.",
    passcodeStepHeading: "Step 2: Enter Admin Passcode",
    passcodeStepText:
      "Google identity verified. Enter your organiser passcode to unlock the control panel.",
    signedInEmailLabel: "Google account",
    switchAccountLabel: "Sign out",
    idLabel: "Admin ID",
    passwordLabel: "Password",
    passcodeLabel: "Admin passcode",
    showPasswordLabel: "Show passcode",
    hidePasswordLabel: "Hide passcode",
    submitLabel: "Unlock admin access",
    submittingLabel: "Verifying...",
    signedInHeading: "Signed in as admin",
    signedInText: "Your admin session is active.",
    goHomeLabel: "Open control panel",
  },
  adminControl: {
    metadataTitle: "Metallum 8.0 Control Panel",
    metadataDescription:
      "Restricted administrative control panel for Metallum 8.0 registrations, accommodation, and system health.",
    bannerCode: "METALLUM 8.0 // ADMIN CONTROL",
    title: "Admin Control Panel",
    subtitle:
      "Manage participant registrations, campus accommodation requests, CSV exports, audit logs, and system health.",
    liveSiteLabel: "Live main page",
    labSandboxLabel: "Lab sandbox",
    serviceKeyMissingNotice:
      "SUPABASE_SECRET_KEY NOT CONFIGURED — SHOWING HEALTH ONLY",
    metrics: {
      profilesLabel: "TOTAL PROFILES",
      registrationsLabel: "EVENT REGISTRATIONS",
      accommodationLabel: "ACCOMMODATION REQUESTS",
      pendingAccommodationLabel: "PENDING ACCOMMODATION",
    },
    registrationsHeading: "Event Registrations",
    searchPlaceholder: "Search name, email, college, phone, or team...",
    allEventsOption: "All events",
    exportCsvLabel: "EXPORT CSV",
    noRegistrations: "No matching event registrations found.",
    accommodationHeading: "Accommodation Requests",
    allStatusOption: "All statuses",
    noAccommodation: "No matching accommodation requests found.",
    updateStatusLabel: "Update",
    updatingStatusLabel: "Saving...",
    deleteEntryLabel: "Delete",
    confirmDeleteLabel: "Confirm",
    cancelDeleteLabel: "Cancel",
    deletingLabel: "Deleting...",
    auditHeading: "Recent Admin Audit Log",
    noAuditLogs: "No admin audit log entries recorded yet.",
    healthHeading: "System Health",
    supabaseHostLabel: "Supabase Project Host",
    dbStatusLabel: "Supabase Live Connectivity",
    eventsTableStatusLabel: "Events Table (public.events)",
    eventsReadySuffix: "rows",
    eventsMissingLabel: "MISSING / NOT EXPOSED",
    siteSectionsTableStatusLabel: "Site Sections Table (public.site_sections)",
    adminAccessTableStatusLabel: "Admin Access Table (public.admin_access)",
    readyLabel: "READY",
    missingTableLabel: "MISSING / NOT EXPOSED",
    okLabel: "OK",
    missingLabel: "MISSING",
    weakSecretLabel: "WEAK (< 32 CHARS)",
    connectedLabel: "CONNECTED",
    unreachableLabel: "UNREACHABLE",
    headers: {
      participant: "Participant",
      email: "Email",
      college: "College",
      phone: "Phone",
      event: "Event",
      esports: "Team / In-Game",
      notes: "Notes",
      dates: "Dates",
      status: "Status",
      submitted: "Submitted",
      action: "Action",
      adminEmail: "Admin Email",
      auditAction: "Action",
      auditTarget: "Target",
    },
    eventsManager: {
      heading: "Manage Events",
      notInitializedBanner:
        "EVENTS TABLE NOT INITIALIZED (PGRST205) — Run supabase/schema.sql in Supabase SQL Editor",
      readOnlyBadge: "READ-ONLY FALLBACK",
      addToggleLabel: "+ Add Event",
      closeFormLabel: "Close Form",
      createSubmitLabel: "Create Event",
      updateSubmitLabel: "Save Changes",
      savingLabel: "Saving...",
      editLabel: "Edit",
      cancelEditLabel: "Cancel",
      archiveLabel: "Archive",
      restoreLabel: "Restore",
      deleteLabel: "Delete",
      confirmDeleteLabel: "Confirm Delete",
      cancelDeleteLabel: "Keep",
      activeBadge: "ACTIVE",
      archivedBadge: "ARCHIVED",
      registrationsSuffix: "registrations",
      deleteBlockedHint: "Archive instead (has registrations)",
      noEvents: "No events found in database.",
      fields: {
        title: "Event Title",
        slug: "Slug (URL ID)",
        questCode: "Quest Code",
        category: "Category",
        mainCategoryOption: "Main Quest",
        preCategoryOption: "Side Quest",
        tagline: "Tagline / Summary",
        eventDate: "Date & Time",
        venue: "Venue",
        prize: "Prize",
        fee: "Fee",
        teamSize: "Team Size",
        posterUrl: "Poster Path or HTTPS URL",
        sortOrder: "Sort Order",
        description: "Overview / Description",
        rules: "Rules (one per line)",
      },
    },
    accessManager: {
      heading: "Admin Access Control",
      accessLevelPrefix: "ACCESS LEVEL",
      setupBanner:
        "ADMIN ACCESS TABLE NOT INITIALIZED — Run supabase/schema.sql in Supabase SQL Editor",
      emailLabel: "Google Email",
      emailPlaceholder: "teammate@gmail.com",
      roleLabel: "Role",
      adminRoleOption: "Admin (Events, Registrations & Accommodation)",
      coordinatorRoleOption: "Coordinator (View Registrations & CSV Export)",
      noteLabel: "Note (optional)",
      notePlaceholder: "Events Head",
      grantButtonLabel: "GRANT ACCESS",
      grantingLabel: "Granting...",
      ownerEnvBadge: "OWNER (ENV)",
      activeBadge: "ACTIVE",
      revokedBadge: "REVOKED",
      addedByPrefix: "Added by",
      revokeLabel: "Revoke",
      restoreLabel: "Re-enable",
      removeLabel: "Remove",
      confirmRemoveLabel: "Confirm Remove",
      cancelRemoveLabel: "Keep",
      noEntries: "No additional DB admins or coordinators added yet.",
    },
    siteSectionsManager: {
      heading: "Manage Site Content",
      notInitializedBanner:
        "SITE SECTIONS TABLE NOT INITIALIZED — Run supabase/schema.sql in Supabase SQL Editor",
      tabs: {
        merch: "Merchandise",
        accommodation: "Accommodation",
        sponsors: "Sponsors",
        team: "Team",
      },
      savingLabel: "Saving...",
      saveMerchLabel: "Save Merchandise",
      saveAccommodationLabel: "Save Accommodation",
      saveSponsorsLabel: "Save Sponsors",
      saveTeamLabel: "Save Team",
      addItemLabel: "+ Add Entry",
      removeLabel: "Remove",
      addSpecLabel: "+ Add Row",
      merchFields: {
        intro: "Section Intro",
        noteHeading: "Ordering Note Heading",
        noteText: "Ordering Note Details",
        title: "Item Name",
        edition: "Edition Label",
        price: "Price",
        status: "Availability Status",
        image: "Image Path or HTTPS URL",
        summary: "Item Summary",
        specsHeading: "Specifications",
        specLabelPlaceholder: "Label (e.g. Material)",
        specValuePlaceholder: "Value (e.g. 240 GSM Cotton)",
      },
      accommodationFields: {
        heading: "Section Heading",
        intro: "Section Intro",
        formHeading: "Request Form Heading",
        formText: "Request Form Subtitle",
        signInPrompt: "Sign-In Prompt",
        detailsHeading: "Information Rows",
        detailLabelPlaceholder: "Label (e.g. Accommodation Fee)",
        detailValuePlaceholder: "Value (e.g. INR 500 or TBA)",
      },
      sponsorsFields: {
        intro: "Section Intro",
        emptyMessage: "Empty State Message (shown when no sponsor is visible)",
        contactEmail: "Sponsor Inquiry Email",
        brochureLink: "Sponsorship Brochure URL (https://... or TBA)",
        brochureTba: "Brochure TBA Label",
        itemsHeading: "Sponsors List",
        name: "Sponsor Name",
        tier: "Tier (e.g. Title Sponsor)",
        websiteUrl: "Website URL (https://... or TBA)",
        logoPath: "Logo Path or HTTPS URL",
        permittedLabel: "Visible on Public Site",
      },
      teamFields: {
        intro: "Section Intro",
        membersHeading: "Team Members",
        name: "Full Name",
        role: "Role / Designation",
        group: "Group",
        photoPath: "Photo Path or HTTPS URL",
        linkedinUrl: "LinkedIn Profile URL (https://...)",
        consentLabel: "Publish on Site",
      },
    },
  },
};
