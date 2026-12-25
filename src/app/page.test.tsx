import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { site } from "@/lib/content";
import { formatAbv, formatDays, formatTimeRange } from "@/lib/format";
import Home from "./page";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

/** Text bez pevných mezer, aby šel porovnávat s obsahem. */
const spaces = (text: string) => text.replace(/\u00a0/g, " ");
const plain = (node: Element | null) => spaces(node?.textContent ?? "");

describe("úvodní stránka", () => {
  it("má jediný hlavní nadpis s názvem pivovaru", () => {
    render(<Home />);
    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(plain(headings[0])).toContain(site.shortName);
  });

  it("ukazuje všechna stálá piva se stylem, alkoholem, hořkostí a popisem", () => {
    const { container } = render(<Home />);
    for (const beer of site.beers.items) {
      const card = container.querySelector(`#${beer.slug}`);
      expect(card, `chybí pivo ${beer.name}`).not.toBeNull();
      expect(within(card as HTMLElement).getByRole("heading", { name: beer.name })).toBeTruthy();
      const text = plain(card);
      expect(text).toContain(beer.style);
      expect(text).toContain(spaces(formatAbv(beer.abv)));
      expect(text).toMatch(new RegExp(`\\b${beer.ibu}\\b`));
      expect(text).toContain(beer.description);
    }
  });

  it("má sekce, na které vede navigace", () => {
    const { container } = render(<Home />);
    const nav = screen.getAllByRole("navigation")[0];
    for (const item of site.nav) {
      expect(within(nav).getAllByRole("link", { name: item.label }).length).toBeGreaterThan(0);
      expect(container.querySelector(item.href), `chybí sekce ${item.href}`).not.toBeNull();
    }
  });

  it("ukazuje adresu a celou otevírací dobu", () => {
    const { container } = render(<Home />);
    const visit = plain(container.querySelector("#navstivte"));
    for (const line of site.visit.address.lines) expect(visit).toContain(line);
    for (const rule of site.visit.hours.rules) {
      expect(visit).toContain(formatDays(rule.days));
      expect(visit).toContain(formatTimeRange(rule.open, rule.close));
    }
    expect(visit).toContain(site.visit.reservations.text);
  });

  it("odkazuje na e-mail a Instagram pivovaru", () => {
    render(<Home />);
    const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href") ?? "");
    expect(hrefs).toContain(`mailto:${site.contact.email}`);
    expect(hrefs).toContain(site.contact.instagram.url);
  });

  it("zmínka o sezónních speciálech vede přímo na Instagram", () => {
    render(<Home />);
    const link = screen.getByRole("link", { name: site.beers.seasonal.linkLabel });
    expect(link.getAttribute("href")).toBe(site.contact.instagram.url);
  });

  it("upozorňuje, že alkohol není pro mladší 18 let", () => {
    const { container } = render(<Home />);
    expect(plain(container)).toContain(site.footer.legal);
  });
});

describe("otevřeno právě teď", () => {
  it("v prohlížeči řekne, jestli je otevřeno", () => {
    // pondělí 21. 12. 2026, 15:00 pražského času
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-21T15:00:00+01:00") });
    const { container } = render(<Home />);
    expect(plain(container)).toContain("Otevřeno · do 22:00");
  });

  it("předem vygenerovaná stránka stav neobsahuje, aby nezastaral", () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).not.toMatch(/Otevřeno|Zavřeno/);
  });
});

describe("navigace na mobilu", () => {
  it("menu se otevře tlačítkem a zavře výběrem odkazu", () => {
    render(<Home />);
    const toggle = screen.getByRole("button", { name: /menu/i });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");

    const menu = document.getElementById(toggle.getAttribute("aria-controls") ?? "");
    expect(menu).not.toBeNull();
    fireEvent.click(within(menu as HTMLElement).getAllByRole("link")[0]);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });
});
