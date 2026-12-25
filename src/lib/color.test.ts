import { describe, expect, it } from "vitest";
import { contrast, luminance, readableOn } from "./color";
import { site } from "./content";
import { palette } from "./palette";

const inks = { cern: palette.cern, papir: palette.papir };

describe("kontrast barev", () => {
  it("počítá jas a kontrast podle WCAG", () => {
    expect(luminance("#000000")).toBe(0);
    expect(luminance("#ffffff")).toBeCloseTo(1);
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21);
    expect(contrast("#ffffff", "#000000")).toBeCloseTo(21);
    expect(contrast("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
  });

  it("na tmavém podkladu vybere světlé písmo a naopak", () => {
    expect(readableOn("#3a1d10", inks)).toBe("papir");
    expect(readableOn("#f0c24b", inks)).toBe("cern");
  });

  it("na barvě každého piva je vybrané písmo čitelné", () => {
    for (const beer of site.beers.items) {
      const ink = readableOn(beer.color, inks);
      expect(contrast(inks[ink], beer.color), beer.name).toBeGreaterThanOrEqual(4.5);
    }
  });
});
