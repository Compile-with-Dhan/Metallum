export interface NavItem {
  label: string;
  href: string;
}

export interface PrivacySection {
  heading: string;
  body: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface DetailRow {
  label: string;
  value: string;
}

export interface SiteConfig {
  eventName: string;
  edition: string;
  tagline: string;
  shortIntro: string;
  organiser: string;
  college: string;
  heroImage: string;
  startDateIso: string;
  dateRangeDisplay: string;
  venue: string;
  venueAddress: string;
  venueMapUrl: string;
  venueMapEmbedUrl: string;
  contactEmail: string;
  contactPhone: string;
  navItems: NavItem[];
  labels: {
    skipToContent: string;
    signIn: string;
    signOut: string;
    profile: string;
    adminLogin: string;
    adminPreviewBadge: string;
    adminSignOut: string;
    dates: string;
    venue: string;
    locationHeading: string;
    openMap: string;
    mapHeading: string;
    mapTitle: string;
    eventsCount: string;
    toggleLightMode: string;
    toggleDarkMode: string;
    contactHeading: string;
    emailPrefix: string;
    phonePrefix: string;
    merchandiseHeading: string;
    viewMerchLabel: string;
    privacyLink: string;
    openMenu: string;
    closeMenu: string;
  };
  auth: {
    callbackError: string;
    signInRequired: string;
    retryLabel: string;
    notConfigured: string;
    inAppBrowserHint: string;
  };
  errors: {
    notFoundCode: string;
    notFoundTitle: string;
    notFoundText: string;
    errorTitle: string;
    errorText: string;
    retryActionLabel: string;
    backHomeLabel: string;
  };
  waiting: {
    statusBadge: string;
    countdownHeading: string;
    liveMessage: string;
    tbaCountdownNote: string;
    eventsPreviewHeading: string;
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
  };
  stage: {
    hiddenHeading: string;
    hudStatus: string;
    hudVersion: string;
    bootLine: string;
    fallbackImage: string;
    fallbackAlt: string;
    toggle3dOffLabel: string;
    toggle3dOnLabel: string;
    toggle3dAriaLabel: string;
    registrationPending: string;
    signInStageLabel: string;
    myProfileLabel: string;
    signOutStageLabel: string;
    exploreEventsLabel: string;
    scrollHint: string;
  };
  home: {
    bannerTitle: string;
    bannerText: string;
    v4PreviewLabel: string;
    eventsHeading: string;
    eventsNote: string;
    mainEventsHeading: string;
    mainEventsNote: string;
    preEventsHeading: string;
    preEventsNote: string;
    viewAllEventsLabel: string;
    merchHeading: string;
    merchLinkLabel: string;
    participationHeading: string;
    participationSteps: Array<{
      step: string;
      title: string;
      detail: string;
    }>;
    scheduleHeading: string;
    scheduleValue: string;
    scheduleFaqLabel: string;
    aboutHeading: string;
    aboutLinkLabel: string;
    accommodationHeading: string;
    accommodationSummary: string;
    accommodationLinkLabel: string;
    sponsorsHeading: string;
    sponsorsValue: string;
    sponsorsLinkLabel: string;
  };
  about: {
    heading: string;
    intro: string;
    sections: DetailRow[];
    faqHeading: string;
    faqs: FaqItem[];
  };
  accommodation: {
    heading: string;
    intro: string;
    details: DetailRow[];
    formPlaceholderHeading: string;
    formPlaceholderText: string;
    signInPrompt: string;
    phoneLabel: string;
    collegeLabel: string;
    checkInLabel: string;
    checkOutLabel: string;
    submitLabel: string;
    submittingLabel: string;
    existingHeading: string;
    statusLabel: string;
    datesLabel: string;
    viewProfileLabel: string;
  };
  profile: {
    heading: string;
    signInHeading: string;
    signInText: string;
    unavailableText: string;
    accountHeading: string;
    nameLabel: string;
    emailLabel: string;
    registrationsHeading: string;
    noRegistrations: string;
    browseEventsLabel: string;
    accommodationHeading: string;
    noAccommodation: string;
    requestAccommodationLabel: string;
    statusLabels: {
      pending: string;
      approved: string;
      rejected: string;
    };
  };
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
  privacy: {
    title: string;
    intro: string;
    sections: PrivacySection[];
  };
  labStage: {
    metadataTitle: string;
    metadataDescription: string;
    bannerLabel: string;
    bannerText: string;
    backToAdminLabel: string;
    liveHomeLabel: string;
    heroVideoUrl: string;
    heroPosterUrl: string;
    tagline: string;
    ctaLabel: string;
    scrollCue: string;
    cardActionLabel: string;
    controls: {
      videoOnLabel: string;
      videoOffLabel: string;
      videoAriaLabel: string;
      particlesOnLabel: string;
      particlesOffLabel: string;
      particlesAriaLabel: string;
      sunToLightLabel: string;
      sunToDarkLabel: string;
    };
    cards: Array<{
      code: string;
      tag: string;
      title: string;
      summary: string;
      meta: string;
      panel: "about" | "events" | "accommodation";
    }>;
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

export const siteContent: SiteConfig = {
  eventName: "Metallum",
  edition: "Metallum 8.0",
  tagline: "Annual Technical Fest of Metallurgy and Materials Engineering",
  shortIntro:
    "The Annual Technical Fest of the Department of Metallurgy and Materials Engineering, IIEST Shibpur, where innovation meets industry, culture, and competition.",
  organiser: "Department of Metallurgy and Materials Engineering",
  college: "IIEST Shibpur",
  heroImage: "/images/hero-bg.webp",
  startDateIso: "2027-02-12T00:00:00+05:30",
  dateRangeDisplay: "12 February 2027",
  venue: "IIEST Shibpur",
  venueAddress: "Department of Metallurgy and Materials Engineering, IIEST Shibpur",
  venueMapUrl:
    "https://www.google.com/maps/search/?api=1&query=Indian+Institute+of+Engineering+Science+and+Technology+Shibpur",
  venueMapEmbedUrl:
    "https://maps.google.com/maps?q=IIEST%20Shibpur,%20Howrah&t=&z=15&ie=UTF8&iwloc=&output=embed",
  contactEmail: "metallumiiestshibpur@gmail.com",
  contactPhone: "7439214044, 8102923687",
  navItems: [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Events", href: "/events" },
    { label: "Merch", href: "/merch" },
    { label: "Sponsors", href: "/sponsors" },
    { label: "Team", href: "/team" },
    { label: "Accommodation", href: "/accommodation" },
  ],
  labels: {
    skipToContent: "Skip to content",
    signIn: "Sign in with Google",
    signOut: "Sign out",
    profile: "Profile",
    adminLogin: "Admin login",
    adminPreviewBadge: "Admin preview",
    adminSignOut: "Admin sign out",
    dates: "Dates",
    venue: "Venue",
    locationHeading: "Location",
    openMap: "Open in Google Maps",
    mapHeading: "Campus map",
    mapTitle: "Map of IIEST Shibpur",
    eventsCount: "Events",
    toggleLightMode: "Switch to light mode",
    toggleDarkMode: "Switch to dark mode",
    contactHeading: "Contact",
    emailPrefix: "Email",
    phonePrefix: "Phone",
    merchandiseHeading: "Merchandise",
    viewMerchLabel: "View merchandise",
    privacyLink: "Privacy",
    openMenu: "Open navigation menu",
    closeMenu: "Close navigation menu",
  },
  auth: {
    callbackError: "Sign in could not be completed. Please try again.",
    signInRequired: "Please sign in with Google to view your profile.",
    retryLabel: "Retry Google sign in",
    notConfigured: "Google sign-in is not configured yet.",
    inAppBrowserHint:
      "If Google sign-in is blocked inside Instagram or WhatsApp, open this link in Chrome or Safari.",
  },
  errors: {
    notFoundCode: "404",
    notFoundTitle: "SIGNAL LOST",
    notFoundText: "The page you requested does not exist.",
    errorTitle: "Something went wrong",
    errorText: "We could not load this page. Please try again.",
    retryActionLabel: "Try again",
    backHomeLabel: "Return to hub",
  },
  waiting: {
    statusBadge: "Coming soon",
    countdownHeading: "EVENT STARTS IN",
    liveMessage: "WE ARE LIVE",
    tbaCountdownNote: "Schedule and countdown dates: TBA",
    eventsPreviewHeading: "Upcoming events",
    days: "Days",
    hours: "Hours",
    minutes: "Minutes",
    seconds: "Seconds",
  },
  stage: {
    hiddenHeading: "Metallum 8.0",
    hudStatus: "METALLUM 8.0 // IIEST SHIBPUR // ONLINE",
    hudVersion: "v8.0",
    bootLine: "BOOTING METALLUM 8.0...",
    fallbackImage: "/images/scene-01-fallback.webp",
    fallbackAlt: "Metallum 8.0 particle wordmark",
    toggle3dOffLabel: "3D: OFF",
    toggle3dOnLabel: "3D: ON",
    toggle3dAriaLabel: "Toggle interactive 3D particle stage",
    registrationPending: "REGISTRATIONS OPEN SOON",
    signInStageLabel: "SIGN IN WITH GOOGLE",
    myProfileLabel: "MY PROFILE",
    signOutStageLabel: "SIGN OUT",
    exploreEventsLabel: "EXPLORE QUESTS",
    scrollHint: "Scroll for location, contact and merchandise",
  },
  home: {
    bannerTitle: "Admin preview active",
    bannerText:
      "Public visitors currently see the coming-soon waiting page. You are viewing the main panel as an admin.",
    v4PreviewLabel: "Open v4 stage preview",
    eventsHeading: "Events",
    eventsNote: "Event schedule, rules, fees, and prizes: TBA",
    mainEventsHeading: "Main Events",
    mainEventsNote:
      "Flagship metallurgy, materials testing, engineering design, quiz, and placement tracks.",
    preEventsHeading: "Pre-Events",
    preEventsNote:
      "Warmup tournaments and competitions in chess, esports, and programming.",
    viewAllEventsLabel: "View all events",
    merchHeading: "Merchs",
    merchLinkLabel: "View official merchandise",
    participationHeading: "How participation works",
    participationSteps: [
      {
        step: "01",
        title: "Sign in with Google",
        detail:
          "Use your Google account once to create your participant profile before registering.",
      },
      {
        step: "02",
        title: "Register for open events",
        detail:
          "Submit your phone and college details (plus In-Game Name and BGMI or Riot ID for esports).",
      },
      {
        step: "03",
        title: "Track status in Profile",
        detail:
          "Check your registered events and campus accommodation request status anytime under Profile.",
      },
    ],
    scheduleHeading: "Schedule & announcements",
    scheduleValue: "Event dates, reporting times, and room allocations: TBA",
    scheduleFaqLabel: "View About & FAQs",
    aboutHeading: "About Metallum",
    aboutLinkLabel: "Read about the event and organisers",
    accommodationHeading: "Accommodation",
    accommodationSummary: "Hostel stay details, charges, and rules: TBA",
    accommodationLinkLabel: "View accommodation details",
    sponsorsHeading: "Sponsors",
    sponsorsValue: "TBA",
    sponsorsLinkLabel: "View sponsors",
  },
  about: {
    heading: "About",
    intro: "Details about Metallum 8.0, the organising department, and IIEST Shibpur.",
    sections: [
      {
        label: "About the event",
        value:
          "The Annual Technical Fest of the Department of Metallurgy and Materials Engineering, IIEST Shibpur, where innovation meets industry, culture, and competition.",
      },
      {
        label: "Organising department",
        value: "Department of Metallurgy and Materials Engineering",
      },
      { label: "College", value: "IIEST Shibpur" },
      { label: "Past editions", value: "TBA" },
    ],
    faqHeading: "Frequently asked questions",
    faqs: [{ question: "FAQs", answer: "TBA" }],
  },
  accommodation: {
    heading: "Accommodation",
    intro:
      "Campus stay information for visiting participants. Online requests will open once registration begins.",
    details: [
      { label: "Available for", value: "TBA" },
      { label: "Location", value: "TBA" },
      { label: "Charges per night", value: "TBA" },
      { label: "What is included", value: "TBA" },
      { label: "Check-in and check-out times", value: "TBA" },
      { label: "Rules and documents required", value: "TBA" },
      { label: "Last date to request", value: "TBA" },
      { label: "How and when payment is collected", value: "TBA" },
      { label: "Contact person", value: "TBA" },
    ],
    formPlaceholderHeading: "Accommodation request",
    formPlaceholderText:
      "Accommodation requests require Google sign-in and will open once dates and charges are confirmed.",
    signInPrompt: "Sign in with Google to submit an accommodation request.",
    phoneLabel: "Phone number (10 digits)",
    collegeLabel: "College / Institution",
    checkInLabel: "Check-in date",
    checkOutLabel: "Check-out date",
    submitLabel: "Submit request",
    submittingLabel: "Submitting...",
    existingHeading: "Your accommodation request",
    statusLabel: "Status",
    datesLabel: "Requested dates",
    viewProfileLabel: "View profile",
  },
  profile: {
    heading: "Profile",
    signInHeading: "Sign in required",
    signInText: "Sign in with Google to view your event registrations and accommodation status.",
    unavailableText: "Google sign-in is not configured yet.",
    accountHeading: "Account",
    nameLabel: "Name",
    emailLabel: "Email",
    registrationsHeading: "Event registrations",
    noRegistrations: "You have not registered for any events yet.",
    browseEventsLabel: "Browse events",
    accommodationHeading: "Accommodation request",
    noAccommodation: "You have not requested accommodation yet.",
    requestAccommodationLabel: "Request accommodation",
    statusLabels: {
      pending: "Pending review",
      approved: "Approved",
      rejected: "Rejected",
    },
  },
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
  privacy: {
    title: "Privacy policy",
    intro:
      "This page explains what personal information Metallum collects when you sign in, register for events, or request accommodation.",
    sections: [
      {
        heading: "What we collect",
        body: "When you sign in with Google, we store your name and email address. When you register for an event or submit an accommodation request, we store your phone number, college name, and requested check-in and check-out dates.",
      },
      {
        heading: "Why we collect it",
        body: "Your details are used only to manage event participation, verify eligibility, communicate schedule changes, and coordinate campus accommodation.",
      },
      {
        heading: "Who can access your data",
        body: "Each user can view only their own profile, registrations, and accommodation status. Event organisers access registration tables directly in the database to run the event and export attendance lists.",
      },
      {
        heading: "Data retention and removal",
        body: "Registration data is kept for the duration of the event and removed after post-event wrap-up. To request correction or deletion of your data, write to the official event contact email.",
      },
    ],
  },
  labStage: {
    metadataTitle: "Metallum 8.0 Lab",
    metadataDescription:
      "Isolated experimental preview for the Metallum 8.0 video stage and theme controls.",
    bannerLabel: "LAB SANDBOX // ISOLATED PREVIEW",
    bannerText: "Experimental video stage preview. Public / remains unchanged.",
    backToAdminLabel: "Admin control",
    liveHomeLabel: "Live main page",
    heroVideoUrl: "/videos/lab-hero.mp4",
    heroPosterUrl: "/videos/lab-hero-poster.webp",
    tagline: "FORGE PROTOCOL // LAB BUILD",
    ctaLabel: "EXPLORE QUESTS",
    scrollCue: "Scroll to ignite the forge",
    cardActionLabel: "Open panel",
    controls: {
      videoOnLabel: "VIDEO: ON",
      videoOffLabel: "VIDEO: OFF",
      videoAriaLabel: "Toggle background stage video",
      particlesOnLabel: "3D: ON",
      particlesOffLabel: "3D: OFF",
      particlesAriaLabel: "Toggle 3D ember particle overlay",
      sunToLightLabel: "Switch lab preview to light mode",
      sunToDarkLabel: "Switch lab preview to dark mode",
    },
    cards: [
      {
        code: "02",
        tag: "INTEL",
        title: "About",
        summary:
          "The Annual Technical Fest of the Department of Metallurgy and Materials Engineering, IIEST Shibpur, where innovation meets industry, culture, and competition.",
        meta: "IIEST Shibpur · 12 February 2027",
        panel: "about",
      },
      {
        code: "03",
        tag: "QUESTS",
        title: "Events",
        summary:
          "Main flagship competitions and Pre-Events at Metallum 8.0. Detailed schedules, rules, and prizes will be updated here.",
        meta: "Fees & Prizes: TBA",
        panel: "events",
      },
      {
        code: "06",
        tag: "BASE CAMP",
        title: "Accommodation",
        summary:
          "Campus stay information for visiting participants. Online requests will open once registration begins.",
        meta: "Charges & Dates: TBA",
        panel: "accommodation",
      },
    ],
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
        "EVENTS TABLE NOT INITIALIZED (PGRST205) — Run supabase/fix-events-table.sql in Supabase SQL Editor",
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
        "ADMIN ACCESS TABLE NOT INITIALIZED — Run supabase/add-admin-access.sql in Supabase SQL Editor",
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
        "SITE SECTIONS TABLE NOT INITIALIZED — Run supabase/add-site-sections.sql in Supabase SQL Editor",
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
