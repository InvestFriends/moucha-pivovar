import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { contrast } from "./color";
import { palette } from "./palette";

// Testy se spouštějí z kořene repozitáře.
const css = readFileSync(resolve("src/app/globals.css"), "utf8");

describe("paleta", () => {
  it("má v kódu stejné hodnoty jako ve stylech", () => {
    for (const [name, value] of Object.entries(palette)) {
      const match = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`, "i"));
      expect(match?.[1].toLowerCase(), `--color-${name}`).toBe(value);
    }
  });

  it("styly neznají barvu, kterou paleta nemá", () => {
    const declared = [...css.matchAll(/--color-([a-z]+):\s*#/g)].map((match) => match[1]);
    expect(declared.sort()).toEqual(Object.keys(palette).sort());
  });

  it("splňuje kontrast WCAG AA pro běžný text na všech plochách, kde text stojí", () => {
    // tuš na žluté (plakát, kontakt) a na papíru, pěna na tuši (příběh, tabule, patička)
    expect(contrast(palette.tus, palette.pivo)).toBeGreaterThanOrEqual(7);
    expect(contrast(palette.tus, palette.pena)).toBeGreaterThanOrEqual(7);
    expect(contrast(palette.pena, palette.tus)).toBeGreaterThanOrEqual(7);
    expect(contrast(palette.pivo, palette.tus)).toBeGreaterThanOrEqual(7);
    // pěna na rumělce (pozvánka, nálepka)
    expect(contrast(palette.pena, palette.rumelka)).toBeGreaterThanOrEqual(4.5);
  });

  it("rumělka jako znak (puntík stavu, plus u sezónních piv) je vidět na žluté i na papíru", () => {
    expect(contrast(palette.rumelka, palette.pivo)).toBeGreaterThanOrEqual(3);
    expect(contrast(palette.rumelka, palette.pena)).toBeGreaterThanOrEqual(3);
  });
});
