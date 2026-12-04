export interface TeamMember {
  name: string;
  role: string;
  group: "Faculty Coordinators" | "Student Team";
  photoPath: string;
  linkedin?: string;
  consentToPublish: boolean;
}

export interface TeamGroupConfig {
  id: "Faculty Coordinators" | "Student Team";
  title: string;
  emptyMessage: string;
}

export interface TeamConfig {
  heading: string;
  intro: string;
  groups: TeamGroupConfig[];
  linkedinLabel: string;
  members: TeamMember[];
}

export const teamContent: TeamConfig = {
  heading: "Team",
  intro: "Faculty coordinators and student organisers behind Metallum.",
  groups: [
    {
      id: "Faculty Coordinators",
      title: "Faculty coordinators",
      emptyMessage: "Faculty coordinators: TBA",
    },
    {
      id: "Student Team",
      title: "Student team",
      emptyMessage: "Student team: TBA",
    },
  ],
  linkedinLabel: "LinkedIn",
  members: [],
};
