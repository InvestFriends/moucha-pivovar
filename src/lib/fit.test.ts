import { describe, expect, it } from "vitest";
import { displayKerning, displayMetrics } from "./display-metrics";
import { fitLine, inkBox, widestAdvance, widestLine, widestWord } from "./fit";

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
    });
  });

  it("sčítá šířky znaků a vyrovnání párů, okraje kresby na krajích odečítá", () => {
    const expected =
      (advance("A") + advance("V") + advance("A") + kern("AV") + kern("VA") - displayMetrics.A[1] - displayMetrics.A[2]) /
      1000;
    expect(kern("AV")).toBeLessThan(0);
    expect(fitLine("AVA").width).toBeCloseTo(expected, 4);
  });

  it("název na plakátu má šířku změřenou v prohlížeči", () => {
    // Chromium, Bricolage Grotesque z repozitáře, font-kerning: normal, bez slitků
    expect(fitLine("PIVOVAR").width).toBeCloseTo(2.674, 3);
    expect(fitLine("MOUCHA").width).toBeCloseTo(2.768, 3);
    expect(fitLine("info@pivovarmoucha.cz").width).toBeCloseTo(7.991, 3);
  });

  it("text, který styl převádí na verzálky, měří jako verzálky", () => {
    expect(fitLine("Moucha", { uppercase: true })).toEqual(fitLine("MOUCHA"));
    expect(fitLine("čt", { uppercase: true })).toEqual(fitLine("ČT"));
    expect(fitLine("Moucha").width).not.toBe(fitLine("MOUCHA").width);
  });

  it("prostrkání se počítá mezi znaky, ne za posledním", () => {
    const plain = fitLine("MOUCHA").width;
    expect(fitLine("MOUCHA", { tracking: -0.03 }).width).toBeCloseTo(plain - 5 * 0.03, 4);
    expect(fitLine("M", { tracking: 0.5 }).width).toBe(fitLine("M").width);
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
    expect(fitLine("MOUCHA").top).toBe(displayMetrics.O[3] / 1000);
    expect(fitLine("ŠNEK").top).toBe(displayMetrics["Š"][3] / 1000);
    expect(fitLine("ŠNEK").top).toBeGreaterThan(fitLine("SNEK").top + 0.1);
    expect(fitLine("MOUCHA").bottom).toBeLessThan(0.03);
    expect(fitLine("Pegas").bottom).toBe(displayMetrics.g[4] / 1000);
  });

  it("řádek začínající znakem s přesahem doleva se posouvá doprava", () => {
    expect(displayMetrics[")"][1]).toBeLessThan(0);
    expect(fitLine(")a").inset).toBeLessThan(0);
  });
});

describe("widestLine, widestAdvance a widestWord", () => {
  it("vybere nejširší řádek", () => {
    expect(widestLine(["12", "Braník", "4+"])).toBe(fitLine("Braník").width);
  });

  it("místo pro řádek, který se nemá zalomit, počítá i s okraji krajních znaků a rezervou", () => {
    const line = fitLine("Braník");
    expect(line.advance).toBeCloseTo(line.width + (displayMetrics.B[1] + displayMetrics.k[2]) / 1000, 4);
    expect(widestAdvance(["12", "Braník"])).toBeCloseTo(line.advance + 0.02, 4);
  });

  it("vybere nejširší slovo titulku", () => {
    expect(widestWord("Přijďte ochutnat")).toBe(widestAdvance(["ochutnat"]));
    expect(widestWord("Přijďte ochutnat", { uppercase: true })).toBe(widestAdvance(["OCHUTNAT"]));
    expect(widestWord("  ")).toBe(1.02);
  });

  it("slova svázaná pevnou mezerou počítá jako jedno", () => {
    expect(widestWord("Přijďte v\u00a0pátek")).toBe(widestAdvance(["v\u00a0pátek"]));
    expect(fitLine("v\u00a0pátek").width).toBe(fitLine("v pátek").width);
  });
});

describe("inkBox", () => {
  it("řekne, kde na řádku leží kresba znaku", () => {
    const [width, left, right, top] = displayMetrics.H;
    const before = (advance("M") + advance("O") + advance("U") + advance("C") + kern("MO") + kern("OU") + kern("UC") + kern("CH")) / 1000;
    const box = inkBox("Moucha", 4, { uppercase: true });
    expect(box.start).toBeCloseTo(before + left / 1000, 4);
    expect(box.width).toBeCloseTo((width - left - right) / 1000, 4);
    expect(box.top).toBe(top / 1000);
  });

  it("první znak začíná svým levým okrajem", () => {
    expect(inkBox("MOUCHA", 0).start).toBe(displayMetrics.M[1] / 1000);
  });

  it("mimo řádek vrací nuly", () => {
    expect(inkBox("MOUCHA", 6)).toEqual({ start: 0, width: 0, top: 0 });
    expect(inkBox("MOUCHA", -1)).toEqual({ start: 0, width: 0, top: 0 });
  });
});
