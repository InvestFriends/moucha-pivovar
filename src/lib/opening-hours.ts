import type { HoursRule } from "./content";
import { dayUntil, dayWhen, formatTime } from "./format";

// Otevírací doba se počítá v pražském čase bez ohledu na to, kde je návštěvník.
// Svátky ani mimořádná zavření obsah webu neuvádí, takže s nimi výpočet nepočítá.

const DAY = 24 * 60;
const WEEK = 7 * DAY;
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
  // weekday: den, kdy se zavírá, je-li to až za víc než 24 hodin; jinak null a stačí hodina
  | { open: true; closesAt: string; weekday: number | null }
  // otevřeno bez přestávky celý týden
  | { open: true; closesAt: null }
  | { open: false; opensAt: string; inDays: number; weekday: number }
  | { open: false; opensAt: null };

/** „14:30“ → 870 minut od půlnoci. */
export function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/** Minuty od půlnoci (i z dalšího dne) jako čas: 870 → „14:30“, 1560 → „02:00“. */
function toTime(minutes: number): string {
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

/**
 * Všechny úseky od včerejška (směna přes půlnoc ještě může běžet) na týden dopředu, v minutách
 * od dnešní půlnoci a seřazené podle začátku.
 */
function timeline(rules: HoursRule[], weekday: number): [number, number][] {
  const spans: [number, number][] = [];
  for (let offset = -1; offset <= 7; offset += 1) {
    const day = ((weekday - 1 + offset + 7) % 7) + 1;
    for (const [start, end] of intervals(rules, day)) spans.push([start + offset * DAY, end + offset * DAY]);
  }
  return spans.sort((a, b) => a[0] - b[0]);
}

export function getOpeningStatus(rules: HoursRule[], now: Date): OpeningStatus {
  return statusAt(rules, pragueTime(now));
}

/** Stav v daný den a minutu pražského času. */
function statusAt(rules: HoursRule[], { weekday, minutes }: PragueTime): OpeningStatus {
  const spans = timeline(rules, weekday);
  const weekdayIn = (days: number) => ((weekday - 1 + days) % 7) + 1;

  // Kdy se zavírá: konec běžícího úseku se posouvá, dokud na něj bez mezery navazuje další
  // (pátek do 24:00 a sobota od 0:00) nebo se s ním překrývá.
  let end: number | null = null;
  for (const [start, stop] of spans) {
    if (end === null) {
      if (start <= minutes && minutes < stop) end = stop;
    } else if (start <= end && stop > end) {
      end = stop;
    }
  }

  if (end !== null) {
    if (end - minutes >= WEEK) return { open: true, closesAt: null };
    // Půlnoc na konci dne patří ke dni, který končí, a píše se 24:00.
    const midnight = end % DAY === 0;
    const day = midnight ? end / DAY - 1 : Math.floor(end / DAY);
    return {
      open: true,
      closesAt: midnight ? "24:00" : toTime(end),
      weekday: end - minutes > DAY ? weekdayIn(day) : null,
    };
  }

  const next = spans.find(([start]) => start > minutes);
  if (!next) return { open: false, opensAt: null };
  const inDays = Math.floor(next[0] / DAY);
  return { open: false, opensAt: toTime(next[0] - inDays * DAY), inDays, weekday: weekdayIn(inDays) };
}

export type OpeningStatusText = { open: boolean; label: string; detail: string };

/** Stav slovy: „Otevřeno · do 22:00“, „Otevřeno · do soboty do půlnoci“, „Zavřeno · otevíráme zítra od 12:00“. */
export function describeOpeningStatus(status: OpeningStatus): OpeningStatusText {
  if (status.open) {
    if (status.closesAt === null) return { open: true, label: "Otevřeno", detail: "nonstop" };
    const time = status.closesAt === "24:00" ? "do půlnoci" : `do ${formatTime(status.closesAt)}`;
    const detail = status.weekday === null ? time : `${dayUntil(status.weekday)} ${time}`;
    return { open: true, label: "Otevřeno", detail };
  }
  if (status.opensAt === null) return { open: false, label: "Zavřeno", detail: "" };
  const when = status.inDays === 0 ? "dnes" : status.inDays === 1 ? "zítra" : dayWhen(status.weekday);
  return { open: false, label: "Zavřeno", detail: `otevíráme ${when} od ${formatTime(status.opensAt)}` };
}

/** Stav jako jeden řádek, tak jak ho web vypisuje: „Zavřeno · otevíráme zítra od 14:00“. */
export function statusLine({ label, detail }: OpeningStatusText): string {
  return detail ? `${label} · ${detail}` : label;
}

/**
 * Nejdelší text stavu, jaký může během týdne vyjít. Stav doplní až prohlížeč; podle délky
 * nejdelšího si na něj stránka předem drží místo, aby po načtení neposkočila.
 *
 * Text se mění jen o půlnoci (dnes, zítra, ve čtvrtek) a v časech, kdy některé pravidlo otevírá
 * nebo zavírá (i den předem: od té chvíle zbývá do zavření méně než den a den se přestane
 * jmenovat). Stačí proto projít tyhle okamžiky v každém dni týdne.
 */
export function longestStatusText(rules: HoursRule[]): string {
  const moments = new Set([0]);
  for (const rule of rules) {
    moments.add(toMinutes(rule.open));
    moments.add(toMinutes(rule.close) % DAY);
  }
  let longest = "";
  for (let weekday = 1; weekday <= 7; weekday += 1) {
    for (const minutes of moments) {
      const line = statusLine(describeOpeningStatus(statusAt(rules, { weekday, minutes })));
      if (line.length > longest.length) longest = line;
    }
  }
  return longest;
}
