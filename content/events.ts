export type EventCategory = "Main Events" | "Pre-Events";

export interface EventFaqItem {
  question: string;
  answer: string;
}

export interface EventContactItem {
  name: string;
  phone: string;
}

export interface EventItem {
  name: string;
  slug: string;
  questCode?: string;
  category: EventCategory;
  summary: string;
  description: string;
  image: string;
  imageAlt: string;
  imageFit?: "cover" | "contain";
  rules: string[];
  stages?: string[];
  judgingCriteria?: string[];
  abstractUrl?: string;
  faqs?: EventFaqItem[];
  contacts?: EventContactItem[];
  dateTime: string;
  venue: string;
  teamSize: string;
  fee: string;
  prize: string;
  eligibility: string;
  coordinator: string;
  registrationOpen: boolean;
}

export const eventsContent = {
  heading: "Events",
  intro:
    "Main flagship competitions and Pre-Events at Metallum 8.0. Detailed schedules, rules, and prizes will be updated here.",
  allCategoriesLabel: "All",
  filterLabel: "Filter by category",
  categories: ["Main Events", "Pre-Events"] as EventCategory[],
  noCategoryMatches: "No events found in this category.",
  emptyMessage: "Events: TBA",
  cardLinkLabel: "View details",
  backLinkLabel: "All events",
  copyLinkLabel: "Copy event link",
  copiedLinkLabel: "Link copied",
  detailLabels: {
    description: "Overview",
    rules: "Rules",
    stages: "Stages",
    judgingCriteria: "Judging criteria",
    abstractLabel: "Sample abstract / problem statement",
    abstractActionLabel: "View document",
    faqs: "Event FAQs",
    contacts: "Event contacts",
    dateTime: "Date and time",
    venue: "Venue",
    teamSize: "Team size",
    fee: "Fee",
    prize: "Prize",
    eligibility: "Eligibility",
    coordinator: "Coordinator",
    registerHeading: "Register",
    registerClosed: "Registration opens soon",
    registerNote:
      "Sign-in and individual event registration will be enabled once schedules are finalised.",
    registerAdminClosedHint:
      "Admin note: ensure this event row is active in Supabase public.events to accept registrations.",
    registerSignInPrompt: "Sign in with Google to register for this event.",
    registerAlreadyDone: "You are registered for this event.",
    viewProfileLabel: "View my registrations",
    phoneLabel: "Phone number (10 digits)",
    collegeLabel: "College / Institution",
    teamNameLabel: "Team name (optional)",
    inGameNameLabel: "In-game Name",
    bgmiIdLabel: "BGMI ID",
    bgmiIdPlaceholder: "Character ID",
    valorantIdLabel: "Riot ID",
    valorantIdPlaceholder: "Name#TAG",
    submitLabel: "Register for event",
    submittingLabel: "Registering...",
  },
  items: [
    {
      name: "Metalloscope",
      slug: "metalloscope",
      category: "Main Events",
      summary: "TBA",
      description: "TBA",
      image: "/images/events/metalloscope.svg",
      imageAlt: "Metalloscope microstructure reticle artwork",
      rules: ["TBA"],
      dateTime: "TBA",
      venue: "TBA",
      teamSize: "TBA",
      fee: "TBA",
      prize: "TBA",
      eligibility: "TBA",
      coordinator: "TBA",
      registrationOpen: false,
    },
    {
      name: "Nirman",
      slug: "nirman",
      category: "Main Events",
      summary: "TBA",
      description: "TBA",
      image: "/images/events/nirman.svg",
      imageAlt: "Nirman structural truss engineering artwork",
      rules: ["TBA"],
      dateTime: "TBA",
      venue: "TBA",
      teamSize: "TBA",
      fee: "TBA",
      prize: "TBA",
      eligibility: "TBA",
      coordinator: "TBA",
      registrationOpen: false,
    },
    {
      name: "Dr. A.K. Seal Memorial Quiz",
      slug: "dr-a-k-seal-memorial-quiz",
      category: "Main Events",
      summary: "TBA",
      description: "TBA",
      image: "/images/events/dr-a-k-seal-memorial-quiz.svg",
      imageAlt: "Dr. A.K. Seal Memorial Quiz emblem artwork",
      rules: ["TBA"],
      dateTime: "TBA",
      venue: "TBA",
      teamSize: "TBA",
      fee: "TBA",
      prize: "TBA",
      eligibility: "TBA",
      coordinator: "TBA",
      registrationOpen: false,
    },
    {
      name: "METAPOLISH",
      slug: "metapolish",
      category: "Main Events",
      summary: "TBA",
      description: "TBA",
      image: "/images/events/metapolish.svg",
      imageAlt: "METAPOLISH rotary polishing disc artwork",
      rules: ["TBA"],
      dateTime: "TBA",
      venue: "TBA",
      teamSize: "TBA",
      fee: "TBA",
      prize: "TBA",
      eligibility: "TBA",
      coordinator: "TBA",
      registrationOpen: false,
    },
    {
      name: "MET-TRICKS",
      slug: "met-tricks",
      category: "Main Events",
      summary: "TBA",
      description: "TBA",
      image: "/images/events/met-tricks.svg",
      imageAlt: "MET-TRICKS ternary phase diagram artwork",
      rules: ["TBA"],
      dateTime: "TBA",
      venue: "TBA",
      teamSize: "TBA",
      fee: "TBA",
      prize: "TBA",
      eligibility: "TBA",
      coordinator: "TBA",
      registrationOpen: false,
    },
    {
      name: "PRORECRUIT",
      slug: "prorecruit",
      category: "Main Events",
      summary: "TBA",
      description: "TBA",
      image: "/images/events/prorecruit.svg",
      imageAlt: "PRORECRUIT placement evaluation dossier artwork",
      rules: ["TBA"],
      dateTime: "TBA",
      venue: "TBA",
      teamSize: "TBA",
      fee: "TBA",
      prize: "TBA",
      eligibility: "TBA",
      coordinator: "TBA",
      registrationOpen: false,
    },
    {
      name: "Chess",
      slug: "chess",
      category: "Pre-Events",
      summary: "TBA",
      description: "TBA",
      image: "/images/events/chess.svg",
      imageAlt: "Chess geometric board artwork",
      rules: ["TBA"],
      dateTime: "TBA",
      venue: "TBA",
      teamSize: "TBA",
      fee: "TBA",
      prize: "TBA",
      eligibility: "TBA",
      coordinator: "TBA",
      registrationOpen: false,
    },
    {
      name: "BGMI",
      slug: "bgmi",
      category: "Pre-Events",
      summary: "TBA",
      description: "TBA",
      image: "/images/events/bgmi.webp",
      imageAlt: "Metallum 2027 BGMI Tournament poster",
      imageFit: "contain",
      rules: ["TBA"],
      dateTime: "TBA",
      venue: "TBA",
      teamSize: "TBA",
      fee: "TBA",
      prize: "TBA",
      eligibility: "TBA",
      coordinator: "TBA",
      registrationOpen: false,
    },
    {
      name: "VALORANT",
      slug: "valorant",
      category: "Pre-Events",
      summary: "TBA",
      description: "TBA",
      image: "/images/events/valorant.svg",
      imageAlt: "VALORANT tactical arena geometric artwork",
      rules: ["TBA"],
      dateTime: "TBA",
      venue: "TBA",
      teamSize: "TBA",
      fee: "TBA",
      prize: "TBA",
      eligibility: "TBA",
      coordinator: "TBA",
      registrationOpen: false,
    },
    {
      name: "M-Code",
      slug: "m-code",
      category: "Pre-Events",
      summary: "TBA",
      description: "TBA",
      image: "/images/events/m-code.svg",
      imageAlt: "M-Code programming challenge artwork",
      rules: ["TBA"],
      dateTime: "TBA",
      venue: "TBA",
      teamSize: "TBA",
      fee: "TBA",
      prize: "TBA",
      eligibility: "TBA",
      coordinator: "TBA",
      registrationOpen: false,
    },
  ] satisfies EventItem[],
};

export function getEventBySlug(slug: string): EventItem | undefined {
  return eventsContent.items.find((event) => event.slug === slug);
}
