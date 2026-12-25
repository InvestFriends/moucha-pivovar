import type { HoursRule } from "./content";
import { dayWhen, formatTime } from "./format";

// Otevírací doba se počítá v pražském čase bez ohledu na to, kde je návštěvník.
// Svátky ani mimořádná zavření obsah webu neuvádí, takže s nimi výpočet nepočítá.

const DAY = 24 * 60;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const pragueFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Prague",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export type PragueTime = {
  /** 1 = pondělí … 7 = neděle */
  weekday: number;
  /** minuty od půlnoci */
  minutes: number;
};

export function pragueTime(date: Date): PragueTime {
  const parts = Object.fromEntries(pragueFormat.formatToParts(date).map((p) => [p.type, p.value]));
  return {
    weekday: WEEKDAYS.indexOf(parts.weekday) + 1,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

export type OpeningStatus =
  | { open: true; closesAt: string }
  | { open: false; opensAt: string; inDays: number; weekday: number }
  | { open: false; opensAt: null };

/** „14:30“ → 870 minut od půlnoci. */
export function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function toTime(minutes: number): string {
  if (minutes === DAY) return "24:00";
  const m = minutes % DAY;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

/** Úseky, kdy je daný den otevřeno, v minutách od jeho půlnoci. Konec po půlnoci přesahuje 1440. */
function intervals(rules: HoursRule[], weekday: number): [number, number][] {
  return rules
    .filter((rule) => rule.days.includes(weekday))
    .map((rule): [number, number] => {
      const start = toMinutes(rule.open);
      const end = toMinutes(rule.close);
      return [start, end <= start ? end + DAY : end];
    });
}

export function getOpeningStatus(rules: HoursRule[], now: Date): OpeningStatus {
  const { weekday, minutes } = pragueTime(now);

  // Včerejší směna, která končí až po půlnoci.
  const yesterday = weekday === 1 ? 7 : weekday - 1;
  for (const [, end] of intervals(rules, yesterday)) {
    if (end > DAY && minutes < end - DAY) return { open: true, closesAt: toTime(end - DAY) };
  }

  for (const [start, end] of intervals(rules, weekday)) {
    if (minutes >= start && minutes < end) return { open: true, closesAt: toTime(end) };
  }

  for (let inDays = 0; inDays <= 7; inDays++) {
    const day = ((weekday - 1 + inDays) % 7) + 1;
    const starts = intervals(rules, day)
      .map(([start]) => start)
      .filter((start) => inDays > 0 || start > minutes)
      .sort((a, b) => a - b);
    if (starts.length > 0) return { open: false, opensAt: toTime(starts[0]), inDays, weekday: day };
  }

  return { open: false, opensAt: null };
}

export type OpeningStatusText = { open: boolean; label: string; detail: string };

/** Stav slovy: „Otevřeno · do 22:00“, „Zavřeno · otevíráme zítra od 12:00“. */
export function describeOpeningStatus(status: OpeningStatus): OpeningStatusText {
  if (status.open) {
    const detail = status.closesAt === "24:00" ? "do půlnoci" : `do ${formatTime(status.closesAt)}`;
    return { open: true, label: "Otevřeno", detail };
  }
  if (status.opensAt === null) return { open: false, label: "Zavřeno", detail: "" };
  const when = status.inDays === 0 ? "dnes" : status.inDays === 1 ? "zítra" : dayWhen(status.weekday);
  return { open: false, label: "Zavřeno", detail: `otevíráme ${when} od ${formatTime(status.opensAt)}` };
}
