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
  });

  it("dává přednost textu, který se vejde plnou velikostí, před delším zmenšeným", () => {
    // obě části dohromady by se vešly jen zmenšené, samotná obec se vejde celá
    expect(stampPlace(["Na Příkopě 12", "110 00 Praha 1"])).toBe("110 00 Praha 1");
    // část mírně delší než oblouk se nekrátí, jen zmenší
    const longish = "Kostelec nad Černými lesy 12";
    expect(stampPlace(["Ulice 1", longish])).toBe(longish);
    expect(stampPlaceSize(longish)).toBeLessThan(11.5);
  });

  it("z příliš dlouhé poslední části nechá začátek po čárku, jinak nic", () => {
    expect(stampPlace(["Kostelec nad Černými lesy, náměstí Smiřických 16"])).toBe("Kostelec nad Černými lesy");
    expect(stampPlace(["Praha 4, Braník, Údolní 212/1 ve dvoře za průjezdem"])).toBe("Praha 4, Braník");
    expect(stampPlace(["Velmi dlouhý název místa bez jediné čárky a bez konce"])).toBe("");
  });

  it("text delší než oblouk zmenší, kratší nechá", () => {
    expect(stampPlaceSize("Braník · Praha 4")).toBe(11.5);
    const size = stampPlaceSize("Kostelec nad Černými lesy 12");
    expect(size).toBeLessThan(11.5);
    expect(size * 28).toBeLessThanOrEqual(11.5 * 24);
    expect(stampPlaceSize("x".repeat(34))).toBe(8.1);
    // nic, co stampPlace vrátí, se nezmenší pod čitelnou mez
    expect(stampPlaceSize("x".repeat(80))).toBe(8);
  });
});
