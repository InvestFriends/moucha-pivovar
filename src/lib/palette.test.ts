import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { contrast } from "./color";
import { palette, type PaletteColor } from "./palette";

// Testy se spouštějí z kořene repozitáře.
const css = readFileSync(resolve("src/app/globals.css"), "utf8");

describe("paleta", () => {
  it("má v kódu stejné hodnoty jako ve stylech", () => {
    for (const name of Object.keys(palette) as PaletteColor[]) {
      const match = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`, "i"));
      expect(match?.[1].toLowerCase(), `--color-${name}`).toBe(palette[name]);
    }
  });

  it("splňuje kontrast WCAG AA pro běžný text na papíru i na rumělce", () => {
    expect(contrast(palette.cern, palette.papir)).toBeGreaterThanOrEqual(7);
    expect(contrast(palette.sed, palette.papir)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(palette.rumelka, palette.papir)).toBeGreaterThanOrEqual(4.5);
    // text v barvě papíru na rumělkové ploše pozvánky
    expect(contrast(palette.papir, palette.rumelka)).toBeGreaterThanOrEqual(4.5);
  });
});
