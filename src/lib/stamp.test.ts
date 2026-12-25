import { describe, expect, it } from "vitest";
import { stampFontSize, stampTime } from "./stamp";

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
});
