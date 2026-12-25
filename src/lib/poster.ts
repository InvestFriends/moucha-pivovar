import { displayAscent, displayCapHeight, displayDescent } from "./display-metrics";
import { type FitOptions, fitLine, inkBox } from "./fit";
import { posterLines } from "./text";

// Sazba názvu na plakátu v úvodu: řádky verzálek roztažené na šířku sloupce. Všechny míry jsou
// ve čtverčících písma daného řádku a počítají se při sestavení z měr titulkového písma,
// v prohlížeči je pak stačí vynásobit velikostí písma (viz .napis v globals.css).

const DISPLAY: FitOptions = { uppercase: true };

/** Řádkování názvu: řádky verzálek stojí těsně nad sebou. */
export const POSTER_LINE_HEIGHT = 0.8;
/** Jak hluboko pod horním okrajem řádku leží účaří; plyne z řádkování a z toho, kolik místa písmo zabírá nad účařím a pod ním. */
const BASELINE = POSTER_LINE_HEIGHT / 2 + (displayAscent - displayDescent) / 2000;
/** Háček, čárka nebo kroužek, které by se k hornímu okraji řádku přiblížily víc než na tolik, dostanou nad řádkem místo navíc. */
const ACCENT_GAP = 0.02;
/** Část názvu širší než tolik čtverčíků se dělí na víc řádků, aby písmo na úzké obrazovce nevyšlo drobné. */
const LINE_LIMIT = 5.5;
/** Písmena se svislým dříkem vlevo, který začíná u horní linky verzálek: na něm moucha drží celá. */
const STEMS = new Set("BDEFHIKLMNPRU");
/** Moucha sedí kousek pod horním okrajem dříku a kousek od jeho levé hrany. */
const PERCH_DROP = 0.045;
const PERCH_INSET = 0.012;

const round = (value: number) => Math.round(value * 10000) / 10000;

export type PosterLine = {
  text: string;
  /** šířka kresby řádku */
  width: number;
  /** prázdný okraj před kresbou prvního znaku */
  inset: number;
  /** místo navíc nad řádkem, které potřebují háčky, čárky a kroužky nad verzálkami */
  above: number;
};

export type PosterTitle = {
  lines: PosterLine[];
  /** výška celého bloku při šířce sloupce 1; podle ní styl pozná, kdy se název na výšku nevejde */
  ratio: number;
  /** kde na posledním řádku sedí moucha (od levého a horního okraje řádku), nebo null, když nemá kam */
  landing: { left: number; top: number } | null;
};

/**
 * Kde na řádku sedí moucha: na dříku písmene co nejblíž předposlednímu (u slova MOUCHA na H).
 * Když řádek žádné písmeno s dříkem nemá, moucha nepřiletí.
 */
function perch(line: PosterLine): PosterTitle["landing"] {
  const chars = [...line.text.toLocaleUpperCase("cs-CZ")];
  const order = [...chars.keys()].reverse();
  // od předposledního písmene k prvnímu, poslední až nakonec
  const index = [...order.slice(1), ...order.slice(0, 1)].find((at) => STEMS.has(chars[at].normalize("NFD")[0]));
  if (index === undefined) return null;
  return {
    left: round(inkBox(line.text, index, DISPLAY).start + PERCH_INSET),
    top: round(line.above + BASELINE - displayCapHeight / 1000 + PERCH_DROP),
  };
}

/** Spočítá sazbu názvu: „Pivovar Moucha“ s krátkým názvem „Moucha“ dá řádky PIVOVAR a MOUCHA. */
export function posterTitle(name: string, shortName: string): PosterTitle {
  const lines = posterLines(name, shortName, (line) => fitLine(line, DISPLAY).width, LINE_LIMIT).map((text) => {
    const fit = fitLine(text, DISPLAY);
    return { text, width: fit.width, inset: fit.inset, above: round(Math.max(0, fit.top - BASELINE + ACCENT_GAP)) };
  });
  return {
    lines,
    ratio: round(lines.reduce((sum, line) => sum + (POSTER_LINE_HEIGHT + line.above) / line.width, 0)),
    landing: lines.length > 0 ? perch(lines[lines.length - 1]) : null,
  };
}
