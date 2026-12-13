// Business details shown across the site. Change them here, not in the pages.
export const site = {
  name: "Pandora Glass Inc.",
  tagline: "Custom glass and mirrors for showers, railings and architectural projects.",
  email: "pandoraglassinc@gmail.com",
  phone: "(416) 804-7306",
  phoneHref: "tel:+14168047306",
  address: { street: "42 Lepage Court", city: "North York, ON" },
  hours: "Mon – Fri · 9am – 5pm",
} as const;

/** Page title in the site's standard format: "<page> — Pandora Glass Inc." */
export const pageTitle = (page: string) => `${page} — ${site.name}`;
