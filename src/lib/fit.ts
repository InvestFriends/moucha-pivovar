import { CARON_GAP, CARON_TRACKING } from "./caron";
import { displayKerning, displayLiningBase, displayMetrics } from "./display-metrics";

// Velké titulky se sázejí přesně na šířku sloupce (název v úvodu, pozvánka, kontakty, údaje
// o pivovaru). Šířka textu se spočítá už při sestavení z měr titulkového písma: šířky znaků,
// vyrovnání párů a prostrkání. V prohlížeči pak stačí jedno dělení v CSS:
// velikost písma = šířka sloupce / šířka textu ve čtverčících. Díky tomu sedí jakýkoli text
// z content/site.json, ne jen ten, pro který byl vzhled navržen.

export type FitOptions = {
  /** prostrkání v em (letter-spacing) */
  tracking?: number;
  /** verzálkové číslice (font-variant-numeric: lining-nums) */
  lining?: boolean;
  /** mezera za ď a ť stažená komponentou Kerned */
  carons?: boolean;
};

export type Fit = {
  /** šířka kresby řádku ve čtverčících (1 = velikost písma) */
  width: number;
  /** šířka řádku i s prázdnými okraji prvního a posledního znaku; podle ní prohlížeč řádky láme */
  advance: number;
  /** prázdné místo před kresbou prvního znaku; o tolik se řádek posouvá doleva, aby lícoval s okrajem */
  inset: number;
  /** jak vysoko nad účaří sahá nejvyšší znak (háčky a čárky nad verzálkami) */
  top: number;
  /** jak hluboko pod účaří sahá nejnižší znak (dotahy písmen g, j, p, y) */
  bottom: number;
  /** šířka kresby posledního znaku a její výška nad účařím */
  last: { width: number; top: number };
};

type Metrics = readonly [advance: number, left: number, right: number, top: number, bottom: number];

const all = Object.values(displayMetrics);
const widest = Math.max(...all.map(([advance]) => advance));
const tallest = Math.max(...all.map((metrics) => metrics[3]));
const deepest = Math.max(...all.map((metrics) => metrics[4]));

/** Neznámý znak se počítá jako největší v písmu: řádek pak vyjde menší, ale nikdy nepřeteče. */
const UNKNOWN: Metrics = [widest, 0, 0, tallest, deepest];

const kerning = new Map<string, number>();
for (const [value, pairs] of displayKerning) {
  for (let index = 0; index < pairs.length; index += 2) kerning.set(pairs.slice(index, index + 2), value);
}

const round = (value: number) => Math.round(value * 10000) / 10000;

/** Znaky řádku tak, jak je čte tabulka měr: verzálkové číslice mají v tabulce vlastní zástupné znaky. */
function glyphs(text: string, lining: boolean): string[] {
  const chars = [...text];
  if (!lining) return chars;
  return chars.map((char) => (char >= "0" && char <= "9" ? String.fromCharCode(displayLiningBase + Number(char)) : char));
}

const metricsOf = (glyph: string): Metrics => displayMetrics[glyph] ?? UNKNOWN;

/** Změří jeden řádek vysazený titulkovým písmem. Prázdný text má šířku 1, aby jím šlo dělit. */
export function fitLine(text: string, { tracking = 0, lining = false, carons = false }: FitOptions = {}): Fit {
  const source = [...text];
  const row = glyphs(text, lining);
  if (row.length === 0) return { width: 1, advance: 1, inset: 0, top: 0, bottom: 0, last: { width: 0, top: 0 } };

  let advance = 0;
  row.forEach((glyph, index) => {
    advance += metricsOf(glyph)[0];
    if (index === row.length - 1) return;
    const tight = carons && CARON_GAP.test(source[index] + source[index + 1]);
    advance += (kerning.get(glyph + row[index + 1]) ?? 0) + (tight ? CARON_TRACKING : tracking) * 1000;
  });

  const first = metricsOf(row[0]);
  const last = metricsOf(row[row.length - 1]);
  return {
    width: round(Math.max(advance - first[1] - last[2], 1) / 1000),
    advance: round(Math.max(advance, 1) / 1000),
    inset: round(first[1] / 1000),
    top: Math.max(...row.map((glyph) => metricsOf(glyph)[3])) / 1000,
    bottom: Math.max(...row.map((glyph) => metricsOf(glyph)[4])) / 1000,
    last: { width: round((last[0] - last[1] - last[2]) / 1000), top: round(last[3] / 1000) },
  };
}

/** Šířka kresby nejširšího z řádků (ve čtverčících). Podle ní se řídí písmo, které mají mít všechny stejné. */
export function widestLine(lines: string[], options: FitOptions = {}): number {
  return Math.max(...lines.map((line) => fitLine(line, options).width), 1);
}

/**
 * Kolik čtverčíků místa potřebuje nejširší z řádků, aby se nezalomil. Na rozdíl od šířky kresby
 * počítá i prázdné okraje krajních znaků a malou rezervu na zaokrouhlení v prohlížeči.
 */
export function widestAdvance(lines: string[], options: FitOptions = {}): number {
  return round(Math.max(...lines.map((line) => fitLine(line, options).advance), 1) + 0.02);
}

/**
 * Šířka nejširšího slova. Titulek, který se smí zalomit, se nesmí zvětšit víc, než kolik unese
 * jeho nejdelší slovo. Slova svázaná pevnou mezerou („v pátek“) se nezalomí, počítají se spolu.
 */
export function widestWord(text: string, options: FitOptions = {}): number {
  return widestLine(text.split(/[ \t\n]+/).filter(Boolean), options);
}
