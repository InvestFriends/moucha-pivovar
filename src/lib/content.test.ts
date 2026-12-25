import { describe, expect, it } from "vitest";
import raw from "../../content/site.json";
import { parseSite, site } from "./content";

const copy = () => structuredClone(raw) as typeof raw;

describe("obsah webu", () => {
  it("content/site.json je úplný a platný", () => {
    expect(site.beers.items.length).toBeGreaterThan(0);
    expect(site.nav.length).toBeGreaterThan(0);
  });

  it("každý den v týdnu má nejvýš jednu otevírací dobu", () => {
    const days = site.visit.hours.rules.flatMap((rule) => rule.days);
    expect(new Set(days).size).toBe(days.length);
  });

  it("odmítne pivo bez názvu a řekne, kde je chyba", () => {
    const broken = copy();
    broken.beers.items[0].name = "";
    expect(() => parseSite(broken)).toThrow(/content\/site\.json[\s\S]*beers\.items\[0\]\.name/);
  });

  it("odmítne čas ve špatném tvaru", () => {
    const broken = copy();
    broken.visit.hours.rules[0].open = "14h";
    expect(() => parseSite(broken)).toThrow(/HH:MM/);
  });

  it("odmítne den, který je v otevírací době dvakrát", () => {
    const broken = copy();
    broken.visit.hours.rules[1].days = [4, 5];
    expect(() => parseSite(broken)).toThrow(/jen jednou/);
  });

  it("odmítne dvě piva se stejným slugem", () => {
    const broken = copy();
    broken.beers.items[1].slug = broken.beers.items[0].slug;
    expect(() => parseSite(broken)).toThrow(/jiný slug/);
  });

  it("odmítne odkaz v menu, který není kotvou na stránce", () => {
    const broken = copy();
    broken.nav[0].href = "https://example.com";
    expect(() => parseSite(broken)).toThrow(/kotva/);
  });
});
