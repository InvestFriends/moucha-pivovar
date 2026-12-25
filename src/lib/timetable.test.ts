import { describe, expect, it } from "vitest";
import type { HoursRule } from "./content";
import { buildTimetable, timePosition } from "./timetable";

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

  it("najde polohu aktuálního času na ose", () => {
    const table = buildTimetable(rules);
    expect(timePosition(table, 18 * 60)).toBeCloseTo(0.5);
    expect(timePosition(table, 12 * 60)).toBe(0);
    expect(timePosition(table, 9 * 60)).toBeNull();

    const late = buildTimetable([{ days: [5], open: "18:00", close: "02:00" }]);
    expect(timePosition(late, 60)).toBeCloseTo(7 / 8);
    expect(timePosition(late, 3 * 60)).toBeNull();
  });
});
