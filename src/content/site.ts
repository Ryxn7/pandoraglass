// Business details shown across the site. Change them here, not in the pages.
export const site = {
  name: "Pandora Glass Inc.",
  shortName: "Pandora Glass",
  tagline: "Custom glass and mirrors for showers, railings and architectural projects.",
  email: "pandoraglassinc@gmail.com",
  phone: "(416) 804-7306",
  phoneHref: "tel:+14168047306",
  address: { street: "42 Lepage Court", city: "North York, ON" },
  mapUrl: "https://www.google.com/maps/search/?api=1&query=42+Lepage+Court+North+York+ON",
  hours: "Monday to Friday, 9am to 5pm",
} as const;

/** Page title in the site's standard format: "<page> | Pandora Glass Inc." */
export const pageTitle = (page: string) => `${page} | ${site.name}`;

/** Project types offered on the quote form (and the home page's quote starter). */
export const PROJECT_TYPES = [
  "Shower enclosure",
  "Mirror",
  "Glass railing",
  "Storefront or commercial",
  "Custom glass",
  "Repair / replacement",
  "Other",
] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];

/** The quote form's project type for each gallery collection, for "ask about this" links. */
export const COLLECTION_PROJECT_TYPE: Record<string, ProjectType> = {
  "shower-enclosures": "Shower enclosure",
  "glass-railings": "Glass railing",
  mirrors: "Mirror",
  "commercial-glass": "Storefront or commercial",
};
