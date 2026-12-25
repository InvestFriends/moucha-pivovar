import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { HoursRule } from "@/lib/content";
import Timetable from "./Timetable";

const labels = { days: "Den", time: "Hodiny", today: "dnes", now: "teď", closed: "zavřeno" };

const shop: HoursRule[] = [{ days: [1, 2, 3, 4, 5], open: "10:00", close: "18:00" }];
const pub: HoursRule[] = [
  { days: [5], open: "18:00", close: "02:00" },
  { days: [6], open: "12:00", close: "22:00" },
];

/** Řádek jízdního řádu podle zkratky dnů. */
const row = (days: string) => screen.getByText(days).closest(".jr-radek") as HTMLElement;

/** Nastaví hodiny prohlížeče; časy jsou v zimním čase, kdy má Praha posun +01:00. */
const at = (time: string) => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(`${time}+01:00`));
};

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("jízdní řád otevírací doby", () => {
  it("dny bez otevírací doby vypíše na konci jako zavřeno", () => {
    at("2026-12-23T12:00:00"); // středa
    render(<Timetable rules={shop} labels={labels} />);
    const closed = row("So–Ne");
    expect(within(closed).getByText("zavřeno")).toBeTruthy();
    expect(closed.querySelector(".jr-pruh")).toBeNull();
    expect(within(closed).queryByText("dnes")).toBeNull();
  });

  it("když je otevřeno každý den, řádek zavřeno nemá", () => {
    render(<Timetable rules={[{ days: [1, 2, 3, 4, 5, 6, 7], open: "10:00", close: "18:00" }]} labels={labels} />);
    expect(screen.queryByText("zavřeno")).toBeNull();
  });

  it("dnešní řádek označí a rysku „teď“ postaví na jeho osu", () => {
    at("2026-12-23T14:00:00"); // středa, polovina osy 10–18
    render(<Timetable rules={shop} labels={labels} />);
    const today = row("Po–Pá");
    expect(within(today).getByText("dnes")).toBeTruthy();
    const mark = today.querySelector<HTMLElement>(".jr-ted");
    expect(parseFloat(mark?.style.left ?? "")).toBe(50);
    expect(mark?.textContent).toBe("teď");
  });

  it("v zavírací den označí řádek zavřeno a rysku nekreslí", () => {
    at("2026-12-26T14:00:00"); // sobota
    const { container } = render(<Timetable rules={shop} labels={labels} />);
    expect(within(row("So–Ne")).getByText("dnes")).toBeTruthy();
    expect(within(row("Po–Pá")).queryByText("dnes")).toBeNull();
    expect(container.querySelector(".jr-ted")).toBeNull();
  });

  it("po půlnoci nechá rysku na včerejším řádku, dokud včerejší otevření běží", () => {
    at("2026-12-26T01:00:00"); // sobota 1:00, pátek má otevřeno do 2:00
    render(<Timetable rules={pub} labels={labels} />);
    expect(row("Pá").querySelector(".jr-ted")).not.toBeNull();
    expect(row("So").querySelector(".jr-ted")).toBeNull();
    // dnešek je ale sobota
    expect(within(row("So")).getByText("dnes")).toBeTruthy();
  });

  it("předem vygenerovaná tabulka je úplná i bez značek času", () => {
    vi.useFakeTimers();
    const { container } = render(<Timetable rules={shop} labels={labels} />);
    expect(container.textContent).toContain("10:00–18:00");
    expect(container.textContent).toContain("Po–Pá");
  });
});
