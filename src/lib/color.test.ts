import { describe, expect, it } from "vitest";
import { contrast, legiblePair, luminance, readableOn, TEXT_CONTRAST } from "./color";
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

});

describe("čitelná dvojice podkladu a písma", () => {
  it("čitelnou barvu nechá, jak je", () => {
    expect(legiblePair("#3a1d10", inks)).toEqual({ background: "#3a1d10", ink: palette.pena });
    expect(legiblePair("#F0C24B", inks)).toEqual({ background: "#f0c24b", ink: palette.tus });
  });

  it("středně tmavou barvu posune jen o nejmenší potřebný kousek", () => {
    // jantarová: tmavý text 4,3 : 1, světlý 4,2 : 1, ani jeden nestačí
    const amber = "#b8621b";
    expect(Math.max(...inks.map((ink) => contrast(ink, amber)))).toBeLessThan(TEXT_CONTRAST);

    const pair = legiblePair(amber, inks);
    expect(contrast(pair.ink, pair.background)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
    // pořád je to táž barva: každá složka se pohnula nejvýš o pár procent rozsahu
    const parts = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
    const shift = parts(pair.background).map((value, index) => Math.abs(value - parts(amber)[index]));
    expect(Math.max(...shift)).toBeLessThanOrEqual(26);
  });

  it("dá čitelnou dvojici pro jakoukoli barvu", () => {
    const levels = [0, 51, 102, 119, 128, 136, 153, 204, 255];
    for (const r of levels) {
      for (const g of levels) {
        for (const b of levels) {
          const color = `#${[r, g, b].map((value) => value.toString(16).padStart(2, "0")).join("")}`;
          const pair = legiblePair(color, inks);
          expect(contrast(pair.ink, pair.background), color).toBeGreaterThanOrEqual(TEXT_CONTRAST);
        }
      }
    }
  });
});
