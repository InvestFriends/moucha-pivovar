// Česká typografie a formáty čísel, dnů a časů.

const NBSP = "\u00a0";

/**
 * Sváže jednopísmenné předložky a spojky (k, s, v, z, o, u, a, i) a čísla s následujícím
 * slovem pevnou mezerou, aby nezůstaly samotné na konci řádku.
 */
export function typo(text: string): string {
  return text
    .replace(/(?<=^|[\s(„])([KkSsVvZzOoUuAaIi])\s+(?=\S)/g, `$1${NBSP}`)
    .replace(/(\d)\s+(?=[\p{L}%°])/gu, `$1${NBSP}`);
}

/** Pořadové číslo na dvě místa, počítáno od nuly: 0 → „01“, 11 → „12“. */
export function ordinal(index: number): string {
  return String(index + 1).padStart(2, "0");
}

/** Obsah alkoholu po česku: 4.5 → „4,5 %“. */
export function formatAbv(abv: number): string {
  return `${abv.toFixed(1).replace(".", ",")}${NBSP}%`;
}

const DAYS_SHORT = ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"];
const DAYS_LONG = ["pondělí", "úterý", "středa", "čtvrtek", "pátek", "sobota", "neděle"];
const DAYS_WHEN = ["v pondělí", "v úterý", "ve středu", "ve čtvrtek", "v pátek", "v sobotu", "v neděli"];
const DAYS_UNTIL = ["do pondělí", "do úterý", "do středy", "do čtvrtka", "do pátku", "do soboty", "do neděle"];

/** Den v týdnu se čísluje 1 = pondělí … 7 = neděle. */
export function dayWhen(day: number): string {
  return DAYS_WHEN[day - 1];
}

/** „do soboty“: den, do kterého něco trvá. */
export function dayUntil(day: number): string {
  return DAYS_UNTIL[day - 1];
}

function runs(days: number[]): number[][] {
  const sorted = [...new Set(days)].sort((a, b) => a - b);
  const result: number[][] = [];
  for (const day of sorted) {
    const last = result[result.length - 1];
    if (last && last[last.length - 1] === day - 1) last.push(day);
    else result.push([day]);
  }
  return result;
}

/** [1, 2, 3, 4] → „Po–Čt“, [7] → „Ne“, [1, 3] → „Po, St“. */
export function formatDays(days: number[]): string {
  return runs(days)
    .map((run) => {
      const first = DAYS_SHORT[run[0] - 1];
      return run.length === 1 ? first : `${first}–${DAYS_SHORT[run[run.length - 1] - 1]}`;
    })
    .join(", ");
}

/** Totéž slovy pro čtečky obrazovky: „pondělí až čtvrtek“. */
export function formatDaysLong(days: number[]): string {
  return runs(days)
    .map((run) => {
      const first = DAYS_LONG[run[0] - 1];
      if (run.length === 1) return first;
      const last = DAYS_LONG[run[run.length - 1] - 1];
      return run.length === 2 ? `${first} a ${last}` : `${first} až ${last}`;
    })
    .join(", ");
}

/** „09:30“ → „9:30“. Půlnoc na konci dne zůstává „24:00“. */
export function formatTime(time: string): string {
  return time.replace(/^0(\d)/, "$1");
}

/** „14:00“ a „22:00“ → „14:00–22:00“. */
export function formatTimeRange(open: string, close: string): string {
  return `${formatTime(open)}–${formatTime(close)}`;
}

/** Totéž slovy pro čtečky obrazovky: „od 14:00 do 22:00“. */
export function formatTimeRangeLong(open: string, close: string): string {
  return `od ${formatTime(open)} do ${formatTime(close)}`;
}
