import type { SocialPlatform } from "@/components/SocialIcon";

export interface SocialLink {
  label: string;
  href: string;
  platform: SocialPlatform;
  handleText: string;
}

export const socialContent = {
  navLabel: "Social links",
  links: [
    {
      label: "LinkedIn",
      href: "https://in.linkedin.com/company/ssmiiests",
      platform: "linkedin",
      handleText: "ssmiiests",
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/ssm.iiests/",
      platform: "instagram",
      handleText: "@ssm.iiests",
    },
    {
      label: "YouTube",
      href: "https://www.youtube.com/@ssm-iiests",
      platform: "youtube",
      handleText: "@ssm-iiests",
    },
    {
      label: "Facebook",
      href: "https://www.facebook.com/ssmiiests/",
      platform: "facebook",
      handleText: "ssmiiests",
    },
    {
      label: "Website",
      href: "https://www.iiests.ac.in/",
      platform: "globe",
      handleText: "iiests.ac.in",
    },
  ] satisfies SocialLink[],
};
