export interface EventItem {
  name: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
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
  emptyMessage: "Events: TBA",
  cardLinkLabel: "View details",
  backLinkLabel: "All events",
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
    registerClosed: "Registration opens soon",
    registerNote:
      "Sign-in and individual event registration will be enabled once schedules are finalised.",
  },
  items: [
    {
      name: "Metalloscope",
      slug: "metalloscope",
      category: "TBA",
      summary: "TBA",
      description: "TBA",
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
