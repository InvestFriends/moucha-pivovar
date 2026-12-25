import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { site } from "./content";
import { fitLine, inkBox } from "./fit";
import { POSTER_LINE_HEIGHT, posterTitle } from "./poster";

const upper = { uppercase: true };

describe("název na plakátu", () => {
  it("stojí na řádcích změřených jako verzálky", () => {
    const { lines } = posterTitle("Pivovar Moucha", "Moucha");
    expect(lines.map((line) => line.text)).toEqual(["Pivovar", "Moucha"]);
    for (const line of lines) {
      expect(line.width).toBe(fitLine(line.text, upper).width);
      expect(line.inset).toBe(fitLine(line.text, upper).inset);
    }
  });

  it("řádky bez háčků a čárek místo navíc nepotřebují, řádky s nimi ano", () => {
    expect(posterTitle("Pivovar Moucha", "Moucha").lines.map((line) => line.above)).toEqual([0, 0]);
    const [line] = posterTitle("Špýchar", "Špýchar").lines;
    // háček nad Š sahá nad horní okraj řádku; místo navíc ho tam i s malou mezerou vrátí
    expect(line.above).toBeGreaterThan(0.1);
    expect(line.above).toBeLessThan(0.2);
  });

  it("zná výšku celého bloku při šířce sloupce 1", () => {
    const { lines, ratio } = posterTitle("Pivovar Moucha", "Moucha");
    const expected = lines.reduce((sum, line) => sum + (POSTER_LINE_HEIGHT + line.above) / line.width, 0);
    expect(ratio).toBeCloseTo(expected, 4);
    // dva řádky zúžených verzálek jsou dohromady vysoké asi tři pětiny šířky
    expect(ratio).toBeGreaterThan(0.5);
    expect(ratio).toBeLessThan(0.7);
  });

  it("moucha sedí na dříku písmene co nejblíž předposlednímu", () => {
    // MOUCHA: předposlední je H
    const moucha = posterTitle("Pivovar Moucha", "Moucha");
    expect(moucha.landing?.left).toBeCloseTo(inkBox("MOUCHA", 4).start + 0.012, 4);
    // ŠPÝCHAR: A dřík nemá, sedne si na H
    const spychar = posterTitle("Špýchar", "Špýchar");
    expect(spychar.landing?.left).toBeCloseTo(inkBox("ŠPÝCHAR", 4).start + 0.012, 4);
    // VOSÁK: dřík má až poslední písmeno
    expect(posterTitle("Vosák", "Vosák").landing?.left).toBeCloseTo(inkBox("VOSÁK", 4).start + 0.012, 4);
  });

  it("moucha sedí těsně pod horním okrajem verzálek, i když je nad řádkem místo na háčky", () => {
    const plain = posterTitle("Pivovar Moucha", "Moucha");
    const accented = posterTitle("Špýchar", "Špýchar");
    expect(plain.landing?.top).toBeGreaterThan(0.1);
    expect(plain.landing?.top).toBeLessThan(0.15);
    expect(accented.landing?.top).toBeCloseTo((plain.landing?.top ?? 0) + accented.lines[0].above, 4);
  });

  it("na název bez písmene s dříkem moucha nepřiletí", () => {
    expect(posterTitle("Osa", "Osa").landing).toBeNull();
    expect(posterTitle("11°", "11°").landing).toBeNull();
  });

  it("dlouhý název rozdělí na víc řádků", () => {
    const { lines } = posterTitle("Pivovar U Tří lvů a jednorožce", "U Tří lvů a jednorožce");
    expect(lines.length).toBeGreaterThan(2);
    expect(lines.map((line) => line.text.replace(/\u00a0/g, " ")).join(" ")).toBe("Pivovar U Tří lvů a jednorožce");
  });

  it("název z obsahu se dá vysadit", () => {
    const { lines, ratio } = posterTitle(site.name, site.shortName);
    expect(lines.length).toBeGreaterThan(0);
    expect(ratio).toBeGreaterThan(0);
  });

  it("styl bere řádkování z výpočtu, ne z vlastní hodnoty", () => {
    // Testy se spouštějí z kořene repozitáře.
    const css = readFileSync(resolve("src/app/globals.css"), "utf8");
    const rules = [...css.matchAll(/\n  \.napis-radek \{[^}]+\}/g)].map((match) => match[0]).join("\n");
    expect(rules).toContain("line-height: var(--radkovani)");
    expect(rules).toContain("var(--nad)");
    expect(css).toMatch(/--nazev: min\(100cqi, var\(--na-nazev\) \/ var\(--pomer\)\)/);
  });
});
