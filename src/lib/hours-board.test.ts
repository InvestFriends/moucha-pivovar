import { describe, expect, it } from "vitest";
import type { HoursRule } from "./content";
import { closedDays, todayRow } from "./hours-board";

const pub: HoursRule[] = [
  { days: [2, 3, 4], open: "16:00", close: "23:00" },
  { days: [5, 6], open: "18:00", close: "02:00" },
];

describe("tabule otevírací doby", () => {
  it("vyjmenuje dny, kdy je zavřeno", () => {
    expect(closedDays(pub)).toEqual([1, 7]);
    expect(closedDays([{ days: [1, 2, 3, 4, 5, 6, 7], open: "10:00", close: "18:00" }])).toEqual([]);
  });

  it("dnešek je řádek pravidla, do kterého den patří", () => {
    expect(todayRow(pub, 3, 12 * 60)).toBe(0);
    expect(todayRow(pub, 5, 20 * 60)).toBe(1);
  });

  it("zavírací den patří na řádek zavřeno", () => {
    expect(todayRow(pub, 1, 12 * 60)).toBe("closed");
  });

  it("po půlnoci platí včerejší řádek, dokud včerejší otevření běží", () => {
    // neděle 1:00: sobotní otevření končí ve 2:00
    expect(todayRow(pub, 7, 60)).toBe(1);
    // neděle 2:00: už je zavřeno a neděle je zavírací den
    expect(todayRow(pub, 7, 120)).toBe("closed");
    // sobota 1:00: běží páteční otevření; sobota je ve stejném řádku
    expect(todayRow(pub, 6, 60)).toBe(1);
  });

  it("zavírací doba o půlnoci (24:00) do dalšího dne nepřesahuje", () => {
    const rules: HoursRule[] = [
      { days: [5], open: "12:00", close: "24:00" },
      { days: [6], open: "14:00", close: "22:00" },
    ];
    expect(todayRow(rules, 6, 30)).toBe(1);
  });
});
