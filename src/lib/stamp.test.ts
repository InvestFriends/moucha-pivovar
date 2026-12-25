import { describe, expect, it } from "vitest";
import { stampFontSize, stampPlace, stampPlaceSize, stampTime } from "./stamp";

describe("text na razítku", () => {
  it("z věty o otevření nechá jen čas", () => {
    expect(stampTime("otevíráme zítra od 12:00")).toBe("zítra od 12:00");
    expect(stampTime("otevíráme ve čtvrtek od 14:00")).toBe("ve čtvrtek od 14:00");
    expect(stampTime("do 22:00")).toBe("do 22:00");
    expect(stampTime("do půlnoci")).toBe("do půlnoci");
    expect(stampTime("")).toBe("");
  });

  it("krátký text má plnou velikost, dlouhý se zmenší, aby se vešel", () => {
    expect(stampFontSize("do 22:00")).toBe(24);
    const long = "ve čtvrtek od 14:00";
    const size = stampFontSize(long);
    expect(size).toBeLessThan(24);
    expect(long.length * 0.63 * size).toBeLessThanOrEqual(170);
    expect(stampFontSize("")).toBe(24);
  });

  it("na oblouk dá tolik konce adresy, kolik se vejde", () => {
    expect(stampPlace(["Braník", "Praha 4"])).toBe("Braník · Praha 4");
    expect(stampPlace(["Údolní 212/1", "147 00 Praha 4 – Braník"])).toBe("147 00 Praha 4 – Braník");
    expect(stampPlace(["Praha 4"])).toBe("Praha 4");
    expect(stampPlace([])).toBe("");
    // jediná část delší než oblouk se nekrátí, jen zmenší
    const long = "Kostelec nad Černými lesy, náměstí";
    expect(stampPlace(["Ulice 1", long])).toBe(long);
  });

  it("text delší než oblouk zmenší, kratší nechá", () => {
    expect(stampPlaceSize("Braník · Praha 4")).toBe(11.5);
    const size = stampPlaceSize("Kostelec nad Černými lesy 12");
    expect(size).toBeLessThan(11.5);
    expect(size * 28).toBeLessThanOrEqual(11.5 * 24);
    expect(stampPlaceSize("x".repeat(80))).toBe(8);
  });
});
