import { describe, expect, it } from "vitest";
import raw from "../../content/site.json";
import { beerId, parseSite, site } from "./content";

// Rozbitá data se staví ze skutečného obsahu tak, aby testy prošly i po jeho výměně:
// nesahají na druhé pivo, druhé pravidlo ani na konkrétní počet položek.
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

  it("půlnoc na konci dne přijme jen jako zavírací čas", () => {
    const midnight = copy();
    midnight.visit.hours.rules[0].open = "00:00";
    midnight.visit.hours.rules[0].close = "24:00";
    expect(() => parseSite(midnight)).not.toThrow();

    const broken = copy();
    broken.visit.hours.rules[0].open = "24:00";
    expect(() => parseSite(broken)).toThrow(/od 00:00 do 23:59[\s\S]*rules\[0\]\.open/);
  });

  it("odmítne den, který je v otevírací době dvakrát", () => {
    const broken = copy();
    const taken = broken.visit.hours.rules[0].days[0];
    broken.visit.hours.rules.push({ days: [taken], open: "10:00", close: "11:00" });
    expect(() => parseSite(broken)).toThrow(/jen jednou/);
  });

  it("odmítne dvě piva se stejným slugem", () => {
    const broken = copy();
    broken.beers.items.push({ ...broken.beers.items[0], name: "Druhé pivo se stejnou adresou" });
    expect(() => parseSite(broken)).toThrow(/jiný slug/);
  });

  it("odmítne odkaz v menu, který není kotvou na stránce", () => {
    const broken = copy();
    broken.nav[0].href = "https://example.com";
    expect(() => parseSite(broken)).toThrow(/kotva/);
  });

  it("odmítne víc než čtyři údaje o pivovaru, protože se vedle sebe nevejdou", () => {
    const broken = copy();
    broken.about.facts = Array.from({ length: 5 }, (_, index) => ({ value: String(index + 1), label: "Údaj" }));
    expect(() => parseSite(broken)).toThrow(/nejvýš čtyři/);
  });

  it("přijme nealkoholické pivo s nulou", () => {
    const zero = copy();
    zero.beers.items[0].abv = 0;
    expect(parseSite(zero).beers.items[0].abv).toBe(0);
  });

  it("kotva piva nezačíná číslicí a nesrazí se s oddílem stránky", () => {
    expect(beerId("12")).toBe("pivo-12");
    expect(beerId("kontakt")).toBe("pivo-kontakt");
  });

  it("odmítne chybějící popisek ovládání", () => {
    const broken = copy();
    broken.ui.menu = " ";
    expect(() => parseSite(broken)).toThrow(/ui\.menu/);
  });

  it("odmítne heslo, které se do nálepky nevejde", () => {
    const broken = copy();
    broken.hero.sticker = "Čepujeme přímo z tanků, každý den od oběda";
    expect(() => parseSite(broken)).toThrow(/nejvýš 32 znaků/);
  });
});
