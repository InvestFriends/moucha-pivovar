import { describe, expect, it } from "vitest";
import { site } from "./content";
import { breweryJsonLd, jsonLdScript } from "./structured-data";

describe("strukturovaná data pro vyhledávače", () => {
  it("popisují pivovar stejnými údaji jako stránka", () => {
    const data = breweryJsonLd(site, "https://example.cz");
    expect(data["@type"]).toBe("Brewery");
    expect(data.name).toBe(site.name);
    expect(data.email).toBe(site.contact.email);
    expect(data.url).toBe("https://example.cz");
    expect(data.sameAs).toEqual([site.contact.instagram.url]);
  });

  it("převádějí otevírací dobu včetně půlnoci", () => {
    const data = breweryJsonLd(
      {
        ...site,
        visit: {
          ...site.visit,
          hours: { ...site.visit.hours, rules: [{ days: [5, 6], open: "12:00", close: "24:00" }] },
        },
      },
      null,
    );
    expect(data.openingHoursSpecification).toEqual([
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["https://schema.org/Friday", "https://schema.org/Saturday"],
        opens: "12:00",
        closes: "23:59",
      },
    ]);
  });

  it("bez veřejné adresy webu adresu neuvádějí", () => {
    expect(breweryJsonLd(site, null)).not.toHaveProperty("url");
  });

  it("nedovolí textu ukončit značku script", () => {
    expect(jsonLdScript({ name: "</script><script>alert(1)" })).not.toContain("<");
  });
});
