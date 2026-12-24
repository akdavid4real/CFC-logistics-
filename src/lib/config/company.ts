/**
 * Single source of truth for company details shown across the site.
 * Edit here and every page (header, footer, contact, WhatsApp links) updates.
 */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.cfclogisticslimited.com").replace(/\/$/, "");

export const company = {
  name: "CFC Logistics Limited",
  shortName: "CFC Logistics",
  tagline: "Cargo & logistics from Nigeria to your doorstep",
  email: "cfclogistics1625@gmail.com",
  phones: ["09023469229", "08109901982"],
  addresses: [
    "56 Ajibulu Street, Mafoluku, Oshodi, Lagos (off Airport Road)",
    "18 Olowora Street, Mafoluku, Oshodi, Lagos (off Airport Road)",
  ],
  // TODO(confirm with CFC): which days of the week? Only "9am - 6pm" was provided.
  hours: "Open daily 9am – 6pm",
  /** Used for wa.me links. Nigerian numbers: drop the leading 0, prefix 234. */
  whatsappNumber: "2349023469229",
} as const;

export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${company.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function telLink(phone: string): string {
  return `tel:+234${phone.replace(/^0/, "")}`;
}

export const destinations = [
  { name: "United Kingdom", flag: "🇬🇧" },
  { name: "Germany", flag: "🇩🇪" },
  { name: "Belgium", flag: "🇧🇪" },
  { name: "Italy", flag: "🇮🇹" },
  { name: "Ireland", flag: "🇮🇪" },
  { name: "Netherlands", flag: "🇳🇱" },
  { name: "Poland", flag: "🇵🇱" },
  { name: "Sweden", flag: "🇸🇪" },
  { name: "Spain", flag: "🇪🇸" },
  { name: "Portugal", flag: "🇵🇹" },
  { name: "Czech Republic", flag: "🇨🇿" },
  { name: "Hungary", flag: "🇭🇺" },
  { name: "Finland", flag: "🇫🇮" },
  { name: "Lithuania", flag: "🇱🇹" },
  { name: "Norway", flag: "🇳🇴" },
  { name: "Switzerland", flag: "🇨🇭" },
  { name: "Romania", flag: "🇷🇴" },
  { name: "Greece", flag: "🇬🇷" },
  { name: "Malta", flag: "🇲🇹" },
  { name: "United States", flag: "🇺🇸" },
] as const;

/** Names only, for <select> options. "Other" lets customers ask for any country. */
export const destinationNames: string[] = [
  ...destinations.map((d) => d.name),
  "Other (door-to-door to any country)",
];
