export interface NavItem {
  label: string;
  href: string;
}

export interface SocialLink {
  label: string;
  href: string;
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
  labels: {
    skipToContent: string;
    signIn: string;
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
  labels: {
    skipToContent: "Skip to content",
    signIn: "Sign in",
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
};
