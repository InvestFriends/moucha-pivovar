import { describe, expect, it } from "vitest";
import type { HoursRule } from "./content";
import { describeOpeningStatus, getOpeningStatus, pragueTime } from "./opening-hours";

// Otevírací doba taproomu z obsahu webu (pravidlo P-01 z karty aplikace).
const rules: HoursRule[] = [
  { days: [1, 2, 3, 4], open: "14:00", close: "22:00" },
  { days: [5, 6], open: "12:00", close: "24:00" },
  { days: [7], open: "12:00", close: "20:00" },
];

/** Pražský čas v zimě (UTC+1). 21. 12. 2026 je pondělí. */
const winter = (day: number, time: string) => new Date(`2026-12-${day}T${time}:00+01:00`);

const text = (date: Date, r: HoursRule[] = rules) => {
  const { label, detail } = describeOpeningStatus(getOpeningStatus(r, date));
  return detail ? `${label} · ${detail}` : label;
};

describe("pražský čas", () => {
  it("počítá den a minuty v Praze, ne v pásmu návštěvníka", () => {
    expect(pragueTime(new Date("2026-12-21T13:30:00Z"))).toEqual({ weekday: 1, minutes: 14 * 60 + 30 });
    // letní čas: UTC+2
    expect(pragueTime(new Date("2026-07-05T22:15:00Z"))).toEqual({ weekday: 1, minutes: 15 });
  });
});

describe("otevřeno, nebo zavřeno", () => {
  it("v pondělí odpoledne je otevřeno do 22:00", () => {
    expect(text(winter(21, "14:00"))).toBe("Otevřeno · do 22:00");
    expect(text(winter(21, "21:59"))).toBe("Otevřeno · do 22:00");
  });

  it("před otevřením řekne, v kolik se dnes otevírá", () => {
    expect(text(winter(21, "09:00"))).toBe("Zavřeno · otevíráme dnes od 14:00");
    expect(text(winter(21, "13:59"))).toBe("Zavřeno · otevíráme dnes od 14:00");
  });

  it("po zavírací době odkáže na zítřek", () => {
    expect(text(winter(21, "22:00"))).toBe("Zavřeno · otevíráme zítra od 14:00");
    expect(text(winter(24, "23:00"))).toBe("Zavřeno · otevíráme zítra od 12:00");
  });

  it("v pátek a v sobotu je otevřeno do půlnoci", () => {
    expect(text(winter(25, "23:59"))).toBe("Otevřeno · do půlnoci");
    expect(text(winter(26, "12:00"))).toBe("Otevřeno · do půlnoci");
  });

  it("po sobotní půlnoci je zavřeno až do nedělního poledne", () => {
    expect(text(winter(27, "00:00"))).toBe("Zavřeno · otevíráme dnes od 12:00");
  });

  it("v neděli ve 21:00 je zavřeno", () => {
    expect(text(winter(27, "19:59"))).toBe("Otevřeno · do 20:00");
    expect(text(winter(27, "21:00"))).toBe("Zavřeno · otevíráme zítra od 14:00");
  });
});

describe("jiná otevírací doba", () => {
  it("najde další otevřený den, i když je až za několik dní", () => {
    const weekdaysOnly: HoursRule[] = [{ days: [1, 2, 3, 4, 5], open: "10:00", close: "18:00" }];
    expect(text(winter(25, "18:30"), weekdaysOnly)).toBe("Zavřeno · otevíráme v pondělí od 10:00");
    expect(text(winter(26, "11:00"), weekdaysOnly)).toBe("Zavřeno · otevíráme v pondělí od 10:00");
    expect(text(winter(27, "11:00"), weekdaysOnly)).toBe("Zavřeno · otevíráme zítra od 10:00");
  });

  it("jediný otevřený den v týdnu najde i týden dopředu", () => {
    const wednesday: HoursRule[] = [{ days: [3], open: "16:00", close: "20:00" }];
    expect(text(winter(23, "20:00"), wednesday)).toBe("Zavřeno · otevíráme ve středu od 16:00");
    expect(text(winter(22, "20:00"), wednesday)).toBe("Zavřeno · otevíráme zítra od 16:00");
  });

  it("směna přes půlnoc platí i druhý den ráno", () => {
    const late: HoursRule[] = [{ days: [5], open: "18:00", close: "02:00" }];
    expect(text(winter(25, "23:30"), late)).toBe("Otevřeno · do 2:00");
    expect(text(winter(26, "01:59"), late)).toBe("Otevřeno · do 2:00");
    expect(text(winter(26, "02:00"), late)).toBe("Zavřeno · otevíráme v pátek od 18:00");
  });

  it("bez pravidel je prostě zavřeno", () => {
    expect(text(winter(21, "15:00"), [])).toBe("Zavřeno");
  });
});
