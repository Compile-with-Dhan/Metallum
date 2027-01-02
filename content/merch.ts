export interface MerchSpec {
  label: string;
  value: string;
}

export interface MerchItem {
  slug: string;
  name: string;
  edition: string;
  summary: string;
  image: string;
  imageAlt: string;
  price: string;
  status: string;
  specs: MerchSpec[];
}

export const MERCH_COMING_SOON = true;

export const merchContent = {
  heading: "Merchs",
  intro: "Official Metallum 8.0 apparel from the Department of Metallurgy and Materials Engineering, IIEST Shibpur.",
  comingSoonBadge: "Coming Soon",
  comingSoonHeading: "Merch coming soon",
  comingSoonText:
    "Official Metallum 8.0 apparel, sizing details, and pre-orders will open soon.",
  priceLabel: "Price",
  statusLabel: "Availability",
  noteHeading: "Ordering details",
  noteText:
    "Pre-order window, sizing chart, and payment details will be announced soon through official SSM channels.",
  items: [
    {
      slug: "official-metallum-tshirt",
      name: "Official Merchandise T-Shirt",
      edition: "Metallum 8.0 Edition",
      summary:
        "Official Metallum 8.0 commemorative T-shirt featuring the crystal lattice anvil crest.",
      image: "/images/merch/official-tshirt.webp",
      imageAlt:
        "Flat-lay view of the black Official Metallum 8.0 T-shirt with geometric anvil crest",
      price: "TBA",
      status: "TBA",
      specs: [
        { label: "Edition", value: "Metallum 8.0" },
        { label: "Fabric", value: "TBA" },
        { label: "Available sizes", value: "TBA" },
        { label: "Price", value: "TBA" },
        { label: "Collection / pickup", value: "TBA" },
      ],
    },
  ] satisfies MerchItem[],
};
