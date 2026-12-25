import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { CARON_GAP, CARON_TRACKING } from "./caron";
import { displayKerning, displayLiningBase, displayMetrics } from "./display-metrics";
import { fitLine, widestAdvance, widestLine, widestWord } from "./fit";

const advance = (char: string) => displayMetrics[char][0];
const kern = (pair: string) => {
  for (const [value, pairs] of displayKerning) {
    for (let index = 0; index < pairs.length; index += 2) if (pairs.slice(index, index + 2) === pair) return value;
  }
  return 0;
};

describe("fitLine", () => {
  it("jeden znak měří jen jeho kresbu", () => {
    const [width, left, right, top, bottom] = displayMetrics.M;
    expect(fitLine("M")).toEqual({
      width: (width - left - right) / 1000,
      advance: width / 1000,
      inset: left / 1000,
      top: top / 1000,
      bottom: bottom / 1000,
      last: { width: (width - left - right) / 1000, top: top / 1000 },
    });
  });

  it("sčítá šířky znaků a vyrovnání párů, okraje kresby na krajích odečítá", () => {
    const expected =
      (advance("M") + advance("o") + advance("u") + kern("Mo") + kern("ou") - displayMetrics.M[1] - displayMetrics.u[2]) /
      1000;
    expect(kern("Mo")).toBeLessThan(0);
    expect(fitLine("Mou").width).toBeCloseTo(expected, 4);
  });

  it("název „Moucha“ má šířku změřenou v prohlížeči", () => {
    // 6 znaků × 0,6226 čtverčíku: hodnota, na kterou byl úvod původně ručně seřízen
    expect(fitLine("Moucha", { tracking: -0.03 }).width).toBeCloseTo(3.7356, 2);
  });

  it("prostrkání se počítá mezi znaky, ne za posledním", () => {
    const plain = fitLine("Moucha").width;
    expect(fitLine("Moucha", { tracking: -0.03 }).width).toBeCloseTo(plain - 5 * 0.03, 4);
    expect(fitLine("M", { tracking: 0.5 }).width).toBe(fitLine("M").width);
  });

  it("za ď a ť před písmenem bere stažené prostrkání jako komponenta Kerned", () => {
    const tracking = -0.03;
    const plain = fitLine("Přijďte", { tracking }).width;
    // jedna mezera (za ď) dostane místo běžného prostrkání to stažené
    expect(fitLine("Přijďte", { tracking, carons: true }).width).toBeCloseTo(plain - tracking + CARON_TRACKING, 4);
    // na konci slova se nic nestahuje
    expect(fitLine("teď", { carons: true }).width).toBe(fitLine("teď").width);
    expect(fitLine("teď je", { carons: true }).width).toBe(fitLine("teď je").width);
  });

  it("verzálkové číslice mají jinou šířku než skákavé", () => {
    const lining = String.fromCharCode(displayLiningBase + 1);
    expect(displayMetrics[lining]).toBeDefined();
    expect(fitLine("2019", { lining: true }).width).not.toBe(fitLine("2019").width);
    expect(fitLine("1", { lining: true }).last.top).toBe(displayMetrics[lining][3] / 1000);
  });

  it("neznámý znak počítá jako nejširší, aby řádek nikdy nepřetekl", () => {
    const widest = Math.max(...Object.values(displayMetrics).map(([width]) => width));
    expect(displayMetrics["漢"]).toBeUndefined();
    expect(fitLine("漢").width).toBe(widest / 1000);
    expect(fitLine("a漢a").width).toBeGreaterThan(fitLine("aMa").width);
  });

  it("prázdný text má šířku 1, aby jím šlo dělit", () => {
    expect(fitLine("").width).toBe(1);
  });

  it("ví, jak vysoko a hluboko řádek sahá", () => {
    // háček nad verzálkou ční nad horní linku verzálek, dotah pod účaří
    expect(fitLine("Moucha").top).toBe(displayMetrics.h[3] / 1000);
    expect(fitLine("Šnek").top).toBe(displayMetrics["Š"][3] / 1000);
    expect(fitLine("Šnek").top).toBeGreaterThan(0.9);
    expect(fitLine("Moucha").bottom).toBeLessThan(0.02);
    expect(fitLine("Pegas").bottom).toBe(displayMetrics.g[4] / 1000);
  });

  it("řádek začínající písmenem s přesahem doleva se posouvá doprava", () => {
    expect(displayMetrics.j[1]).toBeLessThan(0);
    expect(fitLine("jo").inset).toBeLessThan(0);
  });

  it("vrací kresbu posledního znaku, na který si sedá moucha", () => {
    const [width, left, right, top] = displayMetrics.a;
    expect(fitLine("Moucha").last).toEqual({ width: (width - left - right) / 1000, top: top / 1000 });
  });
});

describe("widestLine a widestWord", () => {
  it("vybere nejširší řádek", () => {
    expect(widestLine(["12", "Braník", "4+"])).toBe(fitLine("Braník").width);
  });

  it("vybere nejširší slovo titulku", () => {
    expect(widestWord("Přijďte ochutnat")).toBe(fitLine("ochutnat").width);
    expect(widestWord("  ")).toBe(1);
  });

  it("místo pro řádek, který se nemá zalomit, počítá i s okraji krajních znaků a rezervou", () => {
    const line = fitLine("Braník");
    expect(line.advance).toBeCloseTo(line.width + (displayMetrics.B[1] + displayMetrics["k"][2]) / 1000, 4);
    expect(widestAdvance(["12", "Braník"])).toBeCloseTo(line.advance + 0.02, 4);
  });

  it("slova svázaná pevnou mezerou počítá jako jedno", () => {
    expect(widestWord("Přijďte v\u00a0pátek")).toBe(fitLine("v\u00a0pátek").width);
    expect(fitLine("v\u00a0pátek").width).toBe(fitLine("v pátek").width);
  });
});

describe("stažená mezera za ď a ť", () => {
  it("platí jen před písmenem", () => {
    expect(CARON_GAP.test("ďt")).toBe(true);
    expect(CARON_GAP.test("ťá")).toBe(true);
    expect(CARON_GAP.test("ď ")).toBe(false);
    expect(CARON_GAP.test("ď.")).toBe(false);
    expect(CARON_GAP.test("dt")).toBe(false);
  });

  it("má ve stylech stejnou hodnotu jako ve výpočtu", () => {
    // Testy se spouštějí z kořene repozitáře.
    const css = readFileSync(resolve("src/app/globals.css"), "utf8");
    const match = css.match(/\.hacek\s*\{\s*letter-spacing:\s*(-?[\d.]+)em/);
    expect(Number(match?.[1])).toBe(CARON_TRACKING);
  });
});
