import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import SiteHeader from "./SiteHeader";

const items = [
  { label: "Naše piva", href: "#piva" },
  { label: "O nás", href: "#o-nas" },
];

const labels = { nav: "Hlavní navigace", menu: "Menu" };

const link = (name: string) => screen.getByRole("link", { name });

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("rozbalovací navigace", () => {
  it("tlačítko odkazuje na seznam, který ovládá", () => {
    render(<SiteHeader name="Pivovar Moucha" items={items} labels={labels} />);
    const toggle = screen.getByRole("button", { name: /menu/i });
    const menu = document.getElementById(toggle.getAttribute("aria-controls") ?? "");
    expect(menu?.contains(link("O nás"))).toBe(true);
  });

  it("zavře ji klávesa Escape a fokus se vrátí na tlačítko", () => {
    render(<SiteHeader name="Pivovar Moucha" items={items} labels={labels} />);
    const toggle = screen.getByRole("button", { name: /menu/i });
    fireEvent.click(toggle);
    link("O nás").focus();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(toggle);
  });

  it("zavře ji klepnutí mimo záhlaví, klepnutí uvnitř ne", () => {
    render(
      <>
        <SiteHeader name="Pivovar Moucha" items={items} labels={labels} />
        <main data-testid="obsah" />
      </>,
    );
    const toggle = screen.getByRole("button", { name: /menu/i });
    fireEvent.click(toggle);

    fireEvent.pointerDown(link("Pivovar Moucha"));
    expect(toggle.getAttribute("aria-expanded")).toBe("true");

    fireEvent.pointerDown(screen.getByTestId("obsah"));
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });
});

describe("oddíl, který je právě vidět", () => {
  type Entry = { target: Element; isIntersecting: boolean };

  it("je v navigaci označený jako aktuální místo", () => {
    let notify: (entries: Entry[]) => void = () => {};
    const observed: Element[] = [];
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: (entries: Entry[]) => void) {
          notify = callback;
        }
        observe(element: Element) {
          observed.push(element);
        }
        disconnect() {}
      },
    );

    render(
      <>
        <SiteHeader name="Pivovar Moucha" items={items} labels={labels} />
        <section id="piva" />
        <section id="o-nas" />
      </>,
    );
    const [beers, about] = observed;
    expect(observed.map((element) => element.id)).toEqual(["piva", "o-nas"]);
    expect(link("Naše piva").getAttribute("aria-current")).toBeNull();

    act(() => notify([{ target: beers, isIntersecting: true }]));
    expect(link("Naše piva").getAttribute("aria-current")).toBe("location");

    // na rozhraní dvou oddílů platí ten pozdější
    act(() => notify([{ target: about, isIntersecting: true }]));
    expect(link("Naše piva").getAttribute("aria-current")).toBeNull();
    expect(link("O nás").getAttribute("aria-current")).toBe("location");

    act(() =>
      notify([
        { target: beers, isIntersecting: false },
        { target: about, isIntersecting: false },
      ]),
    );
    expect(link("O nás").getAttribute("aria-current")).toBeNull();
  });

  it("bez podpory v prohlížeči se nic neoznačí a nic nespadne", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    render(<SiteHeader name="Pivovar Moucha" items={items} labels={labels} />);
    expect(link("Naše piva").getAttribute("aria-current")).toBeNull();
  });
});
