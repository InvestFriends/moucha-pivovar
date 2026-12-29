import { cleanup, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { HoursRule } from "@/lib/content";
import HoursBoard from "./HoursBoard";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const labels = { today: "dnes", closed: "zavřeno" };

/** Pondělí a úterý zavřeno, v pátek a v sobotu přes půlnoc. */
const rules: HoursRule[] = [
  { days: [3, 4], open: "16:00", close: "22:00" },
  { days: [5, 6], open: "16:00", close: "02:00" },
  { days: [7], open: "12:00", close: "20:00" },
];

const everyDay: HoursRule[] = [{ days: [1, 2, 3, 4, 5, 6, 7], open: "09:30", close: "22:00" }];

/** Okamžik v týdnu od pondělí 21. 12. 2026; v prosinci má Praha proti UTC posun +01:00. */
function pragueTime(day: number, hours: number, minutes = 0): Date {
  return new Date(Date.UTC(2026, 11, 20 + day, hours - 1, minutes));
}

const board = (list = rules) => <HoursBoard heading="Otevírací doba" rules={list} labels={labels} width={7} />;
const rows = () => [...document.querySelectorAll(".tabule-radek")] as HTMLElement[];
const marked = () => rows().filter((row) => row.dataset.today === "true");
const visible = (row: HTMLElement, selector: string) => row.querySelector(`${selector} [aria-hidden="true"]`)?.textContent;

describe("tabule otevírací doby", () => {
  it("má řádek na každé pravidlo a nakonec řádek pro dny, kdy je zavřeno", () => {
    render(board());
    expect(screen.getByRole("heading", { name: "Otevírací doba" })).toBeTruthy();
    expect(rows().map((row) => visible(row, "dt"))).toEqual(["St–Čt", "Pá–So", "Ne", "Po–Út"]);
    expect(rows().map((row) => row.querySelector("dd")?.textContent)).toEqual([
      "16:00–22:00od 16:00 do 22:00",
      "16:00–2:00od 16:00 do 2:00",
      "12:00–20:00od 12:00 do 20:00",
      "zavřeno",
    ]);
  });

  it("čtečkám říká dny celými slovy", () => {
    // v pondělí je zavřeno, dnešek tak patří do posledního řádku
    vi.useFakeTimers({ toFake: ["Date"], now: pragueTime(1, 10) });
    render(board());
    expect(rows().map((row) => row.querySelector("dt .sr-only")?.textContent)).toEqual([
      "středa a čtvrtek",
      "pátek a sobota",
      "neděle",
      "pondělí a úterý (dnes)",
    ]);
  });

  it("když je otevřeno každý den, řádek pro zavřeno chybí", () => {
    render(board(everyDay));
    expect(rows()).toHaveLength(1);
    expect(document.body.textContent).not.toContain("zavřeno");
  });

  it("označí řádek, do kterého patří dnešek", () => {
    vi.useFakeTimers({ toFake: ["Date"], now: pragueTime(4, 18) });
    render(board());
    expect(marked()).toHaveLength(1);
    expect(marked()[0].querySelector("dt .sr-only")?.textContent).toBe("středa a čtvrtek (dnes)");
    expect(marked()[0].querySelector(".tabule-moucha")).not.toBeNull();
  });

  it("v zavírací den označí řádek se zavřeno", () => {
    vi.useFakeTimers({ toFake: ["Date"], now: pragueTime(1, 18) });
    render(board());
    expect(marked()).toHaveLength(1);
    expect(marked()[0].querySelector("dd")?.textContent).toBe("zavřeno");
    expect(marked()[0].querySelector("dt .sr-only")?.textContent).toBe("pondělí a úterý (dnes)");
  });

  it("po půlnoci, dokud běží včerejší otevření, platí včerejší řádek", () => {
    // neděle 1:00: sobotní otevření do 2:00 ještě běží
    vi.useFakeTimers({ toFake: ["Date"], now: pragueTime(7, 1) });
    render(board());
    expect(visible(marked()[0], "dt")).toBe("Pá–So");
    cleanup();

    // neděle 3:00: už platí nedělní řádek
    vi.setSystemTime(pragueTime(7, 3));
    render(board());
    expect(visible(marked()[0], "dt")).toBe("Ne");
  });

  it("předem vygenerovaná tabule je úplná, jen dnešek v ní označený není", () => {
    const html = renderToStaticMarkup(board());
    expect(html).toContain("St–Čt");
    expect(html).toContain("zavřeno");
    expect(html).not.toContain("data-today");
    expect(html).not.toContain("(dnes)");
    expect(html).not.toMatch(/Otevřeno|Zavřeno/);
  });
});
