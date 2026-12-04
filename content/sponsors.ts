export interface SponsorItem {
  name: string;
  tier: string;
  website: string;
  logoPath: string;
  permitted: boolean;
}

export interface SponsorsConfig {
  heading: string;
  intro: string;
  emptyMessage: string;
  contactHeading: string;
  contactEmailLabel: string;
  contactEmail: string;
  brochureLabel: string;
  brochureLink: string;
  brochureTba: string;
  items: SponsorItem[];
}

export const sponsorsContent: SponsorsConfig = {
  heading: "Sponsors",
  intro: "Organisations supporting Metallum.",
  emptyMessage: "Sponsors: TBA",
  contactHeading: "Sponsorship inquiries",
  contactEmailLabel: "Email",
  contactEmail: "TBA",
  brochureLabel: "Sponsorship brochure",
  brochureLink: "",
  brochureTba: "TBA",
  items: [],
};
