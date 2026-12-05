export interface EventItem {
  name: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
  image: string;
  imageAlt: string;
  imageFit?: "cover" | "contain";
  rules: string[];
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
    "Competitions, quizzes, and tournaments at Metallum. Detailed schedules, rules, and prizes will be updated here.",
  allCategoriesLabel: "All",
  filterLabel: "Filter by category",
  noCategoryMatches: "No events found in this category.",
  emptyMessage: "Events: TBA",
  cardLinkLabel: "View details",
  backLinkLabel: "All events",
  copyLinkLabel: "Copy event link",
  copiedLinkLabel: "Link copied",
  detailLabels: {
    description: "Overview",
    rules: "Rules",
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
      "Admin note: set registration_open = true for this event in Supabase public.events to test registration.",
    registerSignInPrompt: "Sign in with Google to register for this event.",
    registerAlreadyDone: "You are registered for this event.",
    viewProfileLabel: "View my registrations",
    phoneLabel: "Phone number (10 digits)",
    collegeLabel: "College / Institution",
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
      category: "TBA",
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
      name: "Dr. A. K. Seal Memorial Quiz",
      slug: "dr-a-k-seal-memorial-quiz",
      category: "TBA",
      summary: "TBA",
      description: "TBA",
      image: "/images/events/dr-a-k-seal-memorial-quiz.svg",
      imageAlt: "Dr. A. K. Seal Memorial Quiz emblem artwork",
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
      category: "TBA",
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
      name: "BGMI",
      slug: "bgmi",
      category: "TBA",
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
  ] satisfies EventItem[],
};

export function getEventBySlug(slug: string): EventItem | undefined {
  return eventsContent.items.find((event) => event.slug === slug);
}
