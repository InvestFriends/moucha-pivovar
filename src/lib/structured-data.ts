import type { Site } from "./content";

// Strukturovaná data (schema.org) pro vyhledávače, složená ze stejného obsahu jako stránka.

const SCHEMA_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function breweryJsonLd(site: Site, url: string | null): Record<string, unknown> {
  // První řádek adresy je název podniku, zbytek je místo.
  const [, ...locality] = site.visit.address.lines;
  return {
    "@context": "https://schema.org",
    "@type": "Brewery",
    name: site.name,
    description: site.seo.description,
    ...(url ? { url } : {}),
    email: site.contact.email,
    foundingDate: String(site.founded),
    address: {
      "@type": "PostalAddress",
      addressLocality: locality.join(", "),
      addressCountry: "CZ",
    },
    sameAs: [site.contact.instagram.url],
    openingHoursSpecification: site.visit.hours.rules.map((rule) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: rule.days.map((day) => `https://schema.org/${SCHEMA_DAYS[day - 1]}`),
      opens: rule.open,
      // schema.org nezná 24:00; konec dne se zapisuje jako 23:59
      closes: rule.close === "24:00" ? "23:59" : rule.close,
    })),
  };
}

/** JSON bezpečný pro vložení do <script>: znak < nesmí ukončit značku. */
export function jsonLdScript(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
