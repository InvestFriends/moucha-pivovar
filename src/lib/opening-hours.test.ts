import { describe, expect, it } from "vitest";
import type { HoursRule } from "./content";
import { describeOpeningStatus, getOpeningStatus, longestStatusText, pragueTime, statusLine } from "./opening-hours";

// Otevírací doba taproomu z obsahu webu (pravidlo P-01 z karty aplikace).
const rules: HoursRule[] = [
  { days: [1, 2, 3, 4], open: "14:00", close: "22:00" },
  { days: [5, 6], open: "12:00", close: "24:00" },
  { days: [7], open: "12:00", close: "20:00" },
];

/** Pražský čas v zimě (UTC+1). 21. 12. 2026 je pondělí. */
const winter = (day: number, time: string) => new Date(`2026-12-${day}T${time}:00+01:00`);

const text = (date: Date, r: HoursRule[] = rules) => statusLine(describeOpeningStatus(getOpeningStatus(r, date)));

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

describe("otevírací doby, které na sebe navazují", () => {
  it("zavírací hodinu bere až z konce posledního navazujícího úseku", () => {
    // pátek do rána, sobota celý den
    const weekend: HoursRule[] = [
      { days: [5], open: "18:00", close: "02:00" },
      { days: [6], open: "00:00", close: "24:00" },
    ];
    expect(text(winter(26, "01:00"), weekend)).toBe("Otevřeno · do půlnoci");
    expect(text(winter(26, "15:00"), weekend)).toBe("Otevřeno · do půlnoci");
    expect(text(winter(27, "00:00"), weekend)).toBe("Zavřeno · otevíráme v pátek od 18:00");
  });

  it("když se zavírá až za víc než den, řekne i který den", () => {
    const weekend: HoursRule[] = [
      { days: [5], open: "18:00", close: "02:00" },
      { days: [6], open: "00:00", close: "24:00" },
    ];
    expect(text(winter(25, "19:00"), weekend)).toBe("Otevřeno · do soboty do půlnoci");

    const festival: HoursRule[] = [
      { days: [5, 6], open: "00:00", close: "24:00" },
      { days: [7], open: "00:00", close: "20:00" },
    ];
    expect(text(winter(25, "10:00"), festival)).toBe("Otevřeno · do neděle do 20:00");
    expect(text(winter(26, "20:00"), festival)).toBe("Otevřeno · do 20:00");
    expect(text(winter(27, "20:00"), festival)).toBe("Zavřeno · otevíráme v pátek od 0:00");
  });

  it("půlnoc následovaná otevřením od nuly není zavírací hodina", () => {
    const night: HoursRule[] = [
      { days: [5], open: "12:00", close: "24:00" },
      { days: [6], open: "00:00", close: "03:00" },
    ];
    expect(text(winter(25, "23:00"), night)).toBe("Otevřeno · do 3:00");
    expect(text(winter(26, "02:59"), night)).toBe("Otevřeno · do 3:00");
    expect(text(winter(26, "03:00"), night)).toBe("Zavřeno · otevíráme v pátek od 12:00");
  });

  it("překrývající se úseky spojí", () => {
    const overlap: HoursRule[] = [
      { days: [5], open: "18:00", close: "06:00" },
      { days: [6], open: "05:00", close: "12:00" },
    ];
    expect(text(winter(26, "05:30"), overlap)).toBe("Otevřeno · do 12:00");
  });

  it("nepřetržitý provoz hlásí jako nonstop", () => {
    const allWeek = [1, 2, 3, 4, 5, 6, 7];
    expect(text(winter(23, "03:00"), [{ days: allWeek, open: "00:00", close: "24:00" }])).toBe("Otevřeno · nonstop");
    // zavírací hodina stejná jako otevírací znamená celých 24 hodin
    expect(text(winter(23, "03:00"), [{ days: allWeek, open: "10:00", close: "10:00" }])).toBe("Otevřeno · nonstop");
  });

  it("skoro celý týden bez přestávky ještě nonstop není", () => {
    const almost: HoursRule[] = [
      { days: [1, 2, 3, 4, 5, 6], open: "00:00", close: "24:00" },
      { days: [7], open: "00:00", close: "23:00" },
    ];
    expect(text(winter(21, "10:00"), almost)).toBe("Otevřeno · do neděle do 23:00");
    expect(text(winter(27, "22:00"), almost)).toBe("Otevřeno · do 23:00");
    expect(text(winter(27, "23:30"), almost)).toBe("Zavřeno · otevíráme zítra od 0:00");
  });
});

describe("nejdelší text stavu", () => {
  /** Všechny texty, které během týdne vyjdou, minutu po minutě (4. 1. 2027 je pondělí, zimní čas). */
  const everyMinute = (r: HoursRule[]) => {
    const start = Date.UTC(2027, 0, 3, 23, 0);
    const lines = new Set<string>();
    for (let minute = 0; minute < 7 * 24 * 60; minute += 1) lines.add(text(new Date(start + minute * 60000), r));
    return [...lines];
  };
  const longestOf = (lines: string[]) => Math.max(...lines.map((line) => line.length));

  it("u taproomu je to zavřeno s otevřením zítra", () => {
    expect(longestStatusText(rules)).toBe("Zavřeno · otevíráme zítra od 14:00");
  });

  it("je stejně dlouhý jako nejdelší text, který během týdne opravdu vyjde", () => {
    const sets: HoursRule[][] = [
      rules,
      // otevřeno jen o víkendu přes půlnoc: přes týden se čeká několik dní
      [{ days: [5, 6], open: "20:00", close: "04:00" }],
      // šest dní bez přestávky: zavírá se až za několik dní
      [{ days: [1, 2, 3, 4, 5, 6], open: "00:00", close: "24:00" }],
      // otevírá se v jinou hodinu, než se zavírá den předtím
      [
        { days: [2, 4], open: "09:30", close: "13:15" },
        { days: [3], open: "22:00", close: "09:30" },
      ],
      [{ days: [1, 2, 3, 4, 5, 6, 7], open: "00:00", close: "24:00" }],
    ];
    for (const set of sets) {
      const lines = everyMinute(set);
      expect(lines).toContain(longestStatusText(set));
      expect(longestStatusText(set).length).toBe(longestOf(lines));
    }
  });
});
