import type { HoursRule } from "./content";
import { toMinutes } from "./opening-hours";

// Otevírací doba jako tabule: řádek na každé pravidlo a na konci řádek pro dny, kdy je zavřeno.

const WEEK = [1, 2, 3, 4, 5, 6, 7];

/** Dny (1 = pondělí … 7 = neděle), na které žádné pravidlo nepřipadá: zavřeno. */
export function closedDays(rules: HoursRule[]): number[] {
  return WEEK.filter((day) => !rules.some((rule) => rule.days.includes(day)));
}

/**
 * Ke kterému řádku tabule patří právě běžící den: pořadí pravidla, nebo „closed“ pro řádek
 * zavíracích dnů. Krátce po půlnoci může ještě běžet včerejší otevření (pátek 18:00–02:00,
 * v sobotu v jednu ráno): dokud běží, platí včerejší řádek.
 */
export function todayRow(rules: HoursRule[], weekday: number, minutes: number): number | "closed" {
  const yesterday = weekday === 1 ? 7 : weekday - 1;
  const late = rules.findIndex((rule) => {
    if (!rule.days.includes(yesterday)) return false;
    const open = toMinutes(rule.open);
    const close = toMinutes(rule.close);
    return close <= open && minutes < close;
  });
  if (late !== -1) return late;

  const today = rules.findIndex((rule) => rule.days.includes(weekday));
  return today === -1 ? "closed" : today;
}
