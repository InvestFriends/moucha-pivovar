import { displayKerning, displayMetrics } from "./display-metrics";

// Velké titulky se sázejí přesně na šířku sloupce (název v úvodu, kontakty, otevírací doba,
// údaje o pivovaru). Šířka textu se spočítá už při sestavení z měr titulkového písma: šířky
// znaků, vyrovnání párů a prostrkání. V prohlížeči pak stačí jedno dělení v CSS:
// velikost písma = šířka sloupce / šířka textu ve čtverčících. Díky tomu sedí jakýkoli text
// z content/site.json, ne jen ten, pro který byl vzhled navržen.
//
// Tabulka měr je velká, proto tenhle modul smí načítat jen kód, který běží při sestavení
// (serverové komponenty), ne komponenty pro prohlížeč.

export type FitOptions = {
  /** text, který styl převádí na verzálky (text-transform: uppercase), se měří jako verzálky */
  uppercase?: boolean;
  /** prostrkání v em (letter-spacing) */
  tracking?: number;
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

const metricsOf = (glyph: string): Metrics => displayMetrics[glyph] ?? UNKNOWN;

/** Znaky řádku tak, jak je prohlížeč vysází. */
function glyphs(text: string, uppercase: boolean): string[] {
  return [...(uppercase ? text.toLocaleUpperCase("cs-CZ") : text)];
}

/** Kde na řádku začíná každý znak (v tisícinách čtverčíku); poslední položka je konec řádku. */
function origins(row: string[], tracking: number): number[] {
  const result = [0];
  row.forEach((glyph, index) => {
    const next = row[index + 1];
    const gap = next === undefined ? 0 : (kerning.get(glyph + next) ?? 0) + tracking * 1000;
    result.push(result[index] + metricsOf(glyph)[0] + gap);
  });
  return result;
}

/** Změří jeden řádek vysazený titulkovým písmem. Prázdný text má šířku 1, aby jím šlo dělit. */
export function fitLine(text: string, { uppercase = false, tracking = 0 }: FitOptions = {}): Fit {
  const row = glyphs(text, uppercase);
  if (row.length === 0) return { width: 1, advance: 1, inset: 0, top: 0, bottom: 0 };

  const advance = origins(row, tracking)[row.length];
  const first = metricsOf(row[0]);
  const last = metricsOf(row[row.length - 1]);
  return {
    width: round(Math.max(advance - first[1] - last[2], 1) / 1000),
    advance: round(Math.max(advance, 1) / 1000),
    inset: round(first[1] / 1000),
    top: Math.max(...row.map((glyph) => metricsOf(glyph)[3])) / 1000,
    bottom: Math.max(...row.map((glyph) => metricsOf(glyph)[4])) / 1000,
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
  return widestAdvance(text.split(/[ \t\n]+/).filter(Boolean), options);
}

/**
 * Kde na řádku začíná kresba znaku na pozici `index` a jak je široká a vysoká (ve čtverčících,
 * měřeno od začátku řádku včetně prázdného okraje prvního znaku). Podle toho si moucha v úvodu
 * sedá na konkrétní písmeno názvu.
 */
export function inkBox(
  text: string,
  index: number,
  { uppercase = false, tracking = 0 }: FitOptions = {},
): { start: number; width: number; top: number } {
  const row = glyphs(text, uppercase);
  if (index < 0 || index >= row.length) return { start: 0, width: 0, top: 0 };
  const [advance, left, right, top] = metricsOf(row[index]);
  return {
    start: round((origins(row, tracking)[index] + left) / 1000),
    width: round((advance - left - right) / 1000),
    top: round(top / 1000),
  };
}
