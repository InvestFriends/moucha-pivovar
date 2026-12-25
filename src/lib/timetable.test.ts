import { describe, expect, it } from "vitest";
import type { HoursRule } from "./content";
import { buildTimetable, timetableNow } from "./timetable";

const rules: HoursRule[] = [
  { days: [1, 2, 3, 4], open: "14:00", close: "22:00" },
  { days: [5, 6], open: "12:00", close: "24:00" },
  { days: [7], open: "12:00", close: "20:00" },
];

describe("otevírací doba jako jízdní řád", () => {
  it("osa sahá od prvního otevření po poslední zavření", () => {
    const table = buildTimetable(rules);
    expect(table.from).toBe(12 * 60);
    expect(table.to).toBe(24 * 60);
    expect(table.ticks.map((tick) => tick.label)).toEqual(["12", "14", "16", "18", "20", "22", "24"]);
    expect(table.ticks[0].position).toBe(0);
    expect(table.ticks[table.ticks.length - 1].position).toBe(1);
  });

  it("každé pravidlo má pruh ve správném místě osy", () => {
    const [weekdays, weekend, sunday] = buildTimetable(rules).rows;
    expect(weekdays.rule).toBe(rules[0]);
    expect(weekdays.start).toBeCloseTo(2 / 12);
    expect(weekdays.end).toBeCloseTo(10 / 12);
    expect([weekend.start, weekend.end]).toEqual([0, 1]);
    expect(sunday.end).toBeCloseTo(8 / 12);
  });

  it("zaokrouhlí osu na celé dílky", () => {
    const table = buildTimetable([{ days: [1], open: "15:30", close: "21:15" }]);
    expect([table.from, table.to]).toEqual([14 * 60, 22 * 60]);
    expect(table.rows[0].start).toBeCloseTo(1.5 / 8);
  });

  it("zavírání po půlnoci protáhne osu do dalšího dne", () => {
    const table = buildTimetable([{ days: [5], open: "18:00", close: "02:00" }]);
    expect(table.to).toBe(26 * 60);
    expect(table.ticks.map((tick) => tick.label)).toEqual(["18", "20", "22", "24", "2"]);
    expect(table.rows[0].end).toBe(1);
  });

  it("ryska „teď“ patří na řádek dnešního dne", () => {
    const table = buildTimetable(rules);
    // středa 18:00: první řádek (Po–Čt), polovina osy 12–24
    expect(timetableNow(table, 3, 18 * 60)).toEqual({ row: 0, position: 0.5 });
    // neděle v poledne: třetí řádek, začátek osy
    expect(timetableNow(table, 7, 12 * 60)).toEqual({ row: 2, position: 0 });
    // ráno před začátkem osy ryska není
    expect(timetableNow(table, 3, 9 * 60)).toBeNull();
  });

  it("po půlnoci ryska zůstává na včerejším řádku, dokud včerejší otevření běží", () => {
    const late = buildTimetable([
      { days: [5], open: "18:00", close: "02:00" },
      { days: [6], open: "12:00", close: "22:00" },
    ]);
    // sobota 1:00: ještě běží páteční otevření
    const mark = timetableNow(late, 6, 60);
    expect(mark?.row).toBe(0);
    expect(mark?.position).toBeCloseTo(13 / 14);
    // sobota 2:00: pátek skončil, sobotní osa začíná až ve 12
    expect(timetableNow(late, 6, 2 * 60)).toBeNull();
    // neděle 1:00: sobota zavřela ve 22:00 a neděle nemá řádek
    expect(timetableNow(late, 7, 60)).toBeNull();
    // z neděle na pondělí se včerejšek počítá přes konec týdne
    const sunday = buildTimetable([{ days: [7], open: "20:00", close: "01:00" }]);
    expect(timetableNow(sunday, 1, 30)?.row).toBe(0);
  });

  it("vyjmenuje dny, kdy je zavřeno", () => {
    expect(buildTimetable(rules).closed).toEqual([]);
    expect(buildTimetable([{ days: [1, 2, 3, 4, 5], open: "10:00", close: "18:00" }]).closed).toEqual([6, 7]);
    expect(buildTimetable([{ days: [2, 4], open: "10:00", close: "18:00" }]).closed).toEqual([1, 3, 5, 6, 7]);
  });
});
