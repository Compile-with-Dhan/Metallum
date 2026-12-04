export interface NavItem {
  label: string;
  href: string;
}

export interface SocialLink {
  label: string;
  href: string;
}

export interface PrivacySection {
  heading: string;
  body: string;
}

export interface EventHighlight {
  name: string;
  slug: string;
  category: string;
  summary: string;
}

export interface SiteConfig {
  eventName: string;
  edition: string;
  tagline: string;
  shortIntro: string;
  organiser: string;
  college: string;
  startDateIso: string;
  dateRangeDisplay: string;
  venue: string;
  contactEmail: string;
  contactPhone: string;
  navItems: NavItem[];
  socialLinks: SocialLink[];
  eventHighlights: EventHighlight[];
  labels: {
    skipToContent: string;
    signIn: string;
    adminLogin: string;
    adminPreviewBadge: string;
    adminSignOut: string;
    dates: string;
    venue: string;
    contactHeading: string;
    emailPrefix: string;
    phonePrefix: string;
    linksHeading: string;
    socialTba: string;
    privacyLink: string;
    openMenu: string;
    closeMenu: string;
  };
  waiting: {
    statusBadge: string;
    countdownHeading: string;
    liveMessage: string;
    tbaCountdownNote: string;
    socialHeading: string;
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
  };
  preview: {
    bannerTitle: string;
    bannerText: string;
    eventsHeading: string;
    eventsNote: string;
    sponsorsHeading: string;
    sponsorsValue: string;
  };
  adminLogin: {
    title: string;
    description: string;
    idLabel: string;
    passwordLabel: string;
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
}

export const siteContent: SiteConfig = {
  eventName: "Metallum",
  edition: "TBA",
  tagline: "TBA",
  shortIntro: "TBA",
  organiser: "TBA",
  college: "TBA",
  startDateIso: "",
  dateRangeDisplay: "TBA",
  venue: "TBA",
  contactEmail: "TBA",
  contactPhone: "TBA",
  navItems: [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Events", href: "/events" },
    { label: "Sponsors", href: "/sponsors" },
    { label: "Team", href: "/team" },
    { label: "Accommodation", href: "/accommodation" },
  ],
  socialLinks: [
    { label: "Instagram", href: "" },
    { label: "LinkedIn", href: "" },
  ],
  eventHighlights: [
    {
      name: "Metalloscope",
      slug: "metalloscope",
      category: "TBA",
      summary: "TBA",
    },
    {
      name: "Dr. A. K. Seal Memorial Quiz",
      slug: "dr-a-k-seal-memorial-quiz",
      category: "TBA",
      summary: "TBA",
    },
    {
      name: "VALORANT",
      slug: "valorant",
      category: "TBA",
      summary: "TBA",
    },
    {
      name: "BGMI",
      slug: "bgmi",
      category: "TBA",
      summary: "TBA",
    },
  ],
  labels: {
    skipToContent: "Skip to content",
    signIn: "Sign in",
    adminLogin: "Admin login",
    adminPreviewBadge: "Admin preview",
    adminSignOut: "Admin sign out",
    dates: "Dates",
    venue: "Venue",
    contactHeading: "Contact",
    emailPrefix: "Email",
    phonePrefix: "Phone",
    linksHeading: "Links",
    socialTba: "Social links: TBA",
    privacyLink: "Privacy",
    openMenu: "Open navigation menu",
    closeMenu: "Close navigation menu",
  },
  waiting: {
    statusBadge: "Coming soon",
    countdownHeading: "Countdown",
    liveMessage: "We are live",
    tbaCountdownNote: "Schedule and countdown dates: TBA",
    socialHeading: "Updates",
    days: "Days",
    hours: "Hours",
    minutes: "Minutes",
    seconds: "Seconds",
  },
  preview: {
    bannerTitle: "Admin preview active",
    bannerText:
      "Public visitors currently see the coming-soon waiting page. You are viewing the main panel as an admin.",
    eventsHeading: "Events",
    eventsNote: "Event schedule, rules, fees, and prizes: TBA",
    sponsorsHeading: "Sponsors",
    sponsorsValue: "TBA",
  },
  adminLogin: {
    title: "Admin login",
    description:
      "Sign in with your organiser ID and password to preview the full site while coming-soon mode is active.",
    idLabel: "Admin ID",
    passwordLabel: "Password",
    submitLabel: "Sign in",
    submittingLabel: "Signing in...",
    signedInHeading: "Signed in as admin",
    signedInText:
      "Your preview session is active. You can browse the main panel even when the site is in coming-soon mode.",
    goHomeLabel: "Open main panel",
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
};
