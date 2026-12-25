import { describe, expect, it } from "vitest";
import { contrast, luminance, readableOn } from "./color";
import { site } from "./content";
import { palette } from "./palette";

const inks = [palette.tus, palette.pena] as const;

describe("kontrast barev", () => {
  it("počítá jas a kontrast podle WCAG", () => {
    expect(luminance("#000000")).toBe(0);
    expect(luminance("#ffffff")).toBeCloseTo(1);
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21);
    expect(contrast("#ffffff", "#000000")).toBeCloseTo(21);
    expect(contrast("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
  });

  it("odmítne barvu v jiném tvaru než #rrggbb", () => {
    expect(() => luminance("red")).toThrow(/#rrggbb/);
    expect(() => luminance("#fff")).toThrow(/#rrggbb/);
  });

  it("na tmavém podkladu vybere světlé písmo a naopak", () => {
    expect(readableOn("#3a1d10", inks)).toBe(palette.pena);
    expect(readableOn("#f0c24b", inks)).toBe(palette.tus);
  });

  it("na barvě každého piva je vybrané písmo čitelné", () => {
    for (const beer of site.beers.items) {
      const ink = readableOn(beer.color, inks);
      expect(contrast(ink, beer.color), beer.name).toBeGreaterThanOrEqual(4.5);
    }
  });
});
