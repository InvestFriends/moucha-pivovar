import type { HoursRule } from "./content";
import { toMinutes } from "./opening-hours";

// Otevírací doba jako jízdní řád: každé pravidlo je pruh na společné časové ose.
// Osa začíná prvním otevřením a končí posledním zavřením, zaokrouhleno na celé dílky.

const DAY = 24 * 60;

export type TimetableTick = {
  /** Popisek hodiny na ose: 12, 14, … Po půlnoci pokračuje 2, 4. */
  label: string;
  /** Poloha na ose jako podíl její délky (0–1). */
  position: number;
};

export type TimetableRow = {
  rule: HoursRule;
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
    rows: spans.map((s) => ({ rule: s.rule, start: (s.open - from) / length, end: (s.close - from) / length })),
  };
}

/**
 * Poloha času na ose (0–1), nebo null, když na ni nepadne. Čas krátce po půlnoci patří
 * na konec osy, pokud osa přes půlnoc sahá.
 */
export function timePosition(table: Timetable, minutes: number): number | null {
  for (const candidate of [minutes, minutes + DAY]) {
    if (candidate >= table.from && candidate <= table.to) return (candidate - table.from) / (table.to - table.from);
  }
  return null;
}
