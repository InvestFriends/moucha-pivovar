import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import Ticker, { tickerCopies } from "./Ticker";

afterEach(cleanup);

const items = [
  { name: "Moucha 11°", style: "Světlý ležák" },
  { name: "Brána IPA", style: "India Pale Ale" },
];

describe("běžící pás", () => {
  it("čtečkám přečte seznam piv jen jednou, opakování jsou skrytá", () => {
    render(<Ticker label="Na čepu" pauseLabel="Zastavit běžící pás" items={items} />);
    const list = screen.getByRole("list", { name: "Na čepu" });
    expect(within(list).getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "Moucha 11° Světlý ležák",
      "Brána IPA India Pale Ale",
    ]);
    const groups = [...document.querySelectorAll(".pas-skupina")];
    expect(groups).toHaveLength(tickerCopies(items.length));
    expect(groups.slice(1).every((group) => group.getAttribute("aria-hidden") === "true")).toBe(true);
  });

  it("dá se zastavit zaškrtávacím polem s popiskem z obsahu", () => {
    render(<Ticker label="Na čepu" pauseLabel="Zastavit běžící pás" items={items} />);
    const pause = screen.getByRole("checkbox", { name: "Zastavit běžící pás" }) as HTMLInputElement;
    expect(pause.checked).toBe(false);
  });

  it("stylům řekne, kolikrát se skupina opakuje a kolik má položek", () => {
    render(<Ticker label="Na čepu" pauseLabel="Zastavit" items={items} />);
    const strip = document.querySelector(".pas") as HTMLElement;
    expect(strip.style.getPropertyValue("--kopii")).toBe(String(tickerCopies(2)));
    expect(strip.style.getPropertyValue("--polozek")).toBe("2");
  });
});

describe("počet opakování", () => {
  it("krátký lístek se opakuje víckrát, aby pás zakryl i široký monitor", () => {
    expect(tickerCopies(1)).toBeGreaterThan(tickerCopies(2));
    expect(tickerCopies(2)).toBeGreaterThan(tickerCopies(4));
  });

  it("nikdy neklesne pod čtyři", () => {
    for (const count of [4, 6, 12, 40]) expect(tickerCopies(count)).toBe(4);
  });
});
