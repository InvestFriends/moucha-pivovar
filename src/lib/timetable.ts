import type { HoursRule } from "./content";
import { toMinutes } from "./opening-hours";

// Otevírací doba jako jízdní řád: každé pravidlo je pruh na společné časové ose.
// Osa začíná prvním otevřením a končí posledním zavřením, zaokrouhleno na celé dílky.

const DAY = 24 * 60;
const WEEK = [1, 2, 3, 4, 5, 6, 7];

export type TimetableTick = {
  /** Popisek hodiny na ose: 12, 14, … Po půlnoci pokračuje 2, 4. */
  label: string;
  /** Poloha na ose jako podíl její délky (0–1). */
  position: number;
};

export type TimetableRow = {
  rule: HoursRule;
  /** Otevření a zavření v minutách od půlnoci. Zavření po půlnoci je větší než 1440. */
  open: number;
  close: number;
  /** Začátek a konec otevření jako podíl délky osy (0–1). */
  start: number;
  end: number;
};

export type Timetable = {
  /** Rozsah osy v minutách od půlnoci. Konec přesáhne 1440, když se zavírá až po půlnoci. */
  from: number;
  to: number;
  ticks: TimetableTick[];
  rows: TimetableRow[];
  /** Dny (1 = pondělí … 7 = neděle), na které žádné pravidlo nepřipadá: zavřeno. */
  closed: number[];
};

export function buildTimetable(rules: HoursRule[], stepHours = 2): Timetable {
  const step = stepHours * 60;
  const spans = rules.map((rule) => {
    const open = toMinutes(rule.open);
    const close = toMinutes(rule.close);
    return { rule, open, close: close <= open ? close + DAY : close };
  });

  const from = Math.floor(Math.min(...spans.map((s) => s.open)) / step) * step;
  const to = Math.ceil(Math.max(...spans.map((s) => s.close)) / step) * step;
  const length = to - from;

  const ticks: TimetableTick[] = [];
  for (let minutes = from; minutes <= to; minutes += step) {
    const hour = minutes / 60;
    ticks.push({ label: String(hour > 24 ? hour - 24 : hour), position: (minutes - from) / length });
  }

  return {
    from,
    to,
    ticks,
    rows: spans.map((s) => ({ ...s, start: (s.open - from) / length, end: (s.close - from) / length })),
    closed: WEEK.filter((day) => !rules.some((rule) => rule.days.includes(day))),
  };
}

/**
 * Kam na jízdním řádu patří ryska „teď“: pořadí řádku a poloha na ose (0–1). Krátce po půlnoci
 * může ještě běžet včerejší otevření; ryska pak patří na konec včerejšího řádku. Když dnešek
 * žádný řádek nemá nebo čas na osu nepadne, ryska není.
 */
export function timetableNow(table: Timetable, weekday: number, minutes: number): { row: number; position: number } | null {
  const share = (value: number) => (value - table.from) / (table.to - table.from);

  const yesterday = weekday === 1 ? 7 : weekday - 1;
  const late = table.rows.findIndex((row) => row.rule.days.includes(yesterday) && minutes + DAY < row.close);
  if (late !== -1) return { row: late, position: share(minutes + DAY) };

  const row = table.rows.findIndex((candidate) => candidate.rule.days.includes(weekday));
  if (row === -1 || minutes < table.from || minutes > table.to) return null;
  return { row, position: share(minutes) };
}
