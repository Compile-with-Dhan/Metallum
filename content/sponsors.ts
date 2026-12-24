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
  pastSponsorsHeading: string;
  pastSponsorsIntro: string;
  pastSponsorsImage: string;
  pastSponsorsImageAlt: string;
  contactHeading: string;
  contactEmailLabel: string;
  contactEmail: string;
  brochureLabel: string;
  brochureLink: string;
  brochureViewLabel: string;
  brochureDownloadLabel: string;
  brochureTba: string;
  items: SponsorItem[];
}

export const sponsorsContent: SponsorsConfig = {
  heading: "Sponsors",
  intro: "Organisations supporting Metallum.",
  emptyMessage: "Sponsors for Metallum 8.0: TBA",
  pastSponsorsHeading: "Past Sponsors",
  pastSponsorsIntro:
    "Organisations that have supported previous editions of Metallum.",
  pastSponsorsImage: "/images/sponsors/past-sponsors.webp",
  pastSponsorsImageAlt:
    "Past sponsors of Metallum including Tata Steel, SAIL, Electrosteel, JEOL, Varaha Machine Industries, Berger, TMC, PVR INOX, The Belgian Waffle Co., CMERI, Dastur, Jindal Stainless, D&C, ISSDA, Vizag Steel, Tea Board India, Brightus Academy, Meta-Gate, Pizza Hut, Popski, Fronius, Usha Martin, and Instron",
  contactHeading: "Sponsorship inquiries",
  contactEmailLabel: "Email",
  contactEmail: "TBA",
  brochureLabel: "Sponsorship brochure",
  brochureLink:
    "https://drive.google.com/file/d/1Sf9Q07cvFlcjVCUsyywREcIhz4ibLPLA/view?usp=sharing",
  brochureViewLabel: "View brochure",
  brochureDownloadLabel: "Download PDF",
  brochureTba: "TBA",
  items: [],
};
