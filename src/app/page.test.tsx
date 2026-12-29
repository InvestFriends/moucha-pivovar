import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { beerId, site } from "@/lib/content";
import { formatAbv, formatDays, formatTimeRange } from "@/lib/format";
import { longestStatusText } from "@/lib/opening-hours";
import Home from "./page";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

// Testy stránky se opírají jen o to, co je v content/site.json. Po výměně textů, piv nebo
// otevírací doby musí projít beze změny; pevné příklady patří do testů jednotlivých funkcí.

/** Text bez pevných mezer, aby šel porovnávat s obsahem. */
const spaces = (text: string) => text.replace(/\u00a0/g, " ");
const plain = (node: Element | null) => spaces(node?.textContent ?? "");
/** Přístupný název prvku je roven textu z obsahu; stránka do něj sází pevné mezery. */
const named = (text: string) => (name: string) => spaces(name) === text;

/** Okamžik, kdy se podle prvního pravidla otevírací doby právě otevírá. */
function openingMoment(): Date {
  const rule = site.visit.hours.rules[0];
  const [hours, minutes] = rule.open.split(":").map(Number);
  // 21. 12. 2026 je pondělí; v prosinci má Praha proti UTC posun +01:00
  return new Date(Date.UTC(2026, 11, 20 + rule.days[0], hours - 1, minutes));
}

describe("úvodní stránka", () => {
  it("má jediný hlavní nadpis s názvem pivovaru", () => {
    render(<Home />);
    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(plain(headings[0])).toContain(site.shortName);
  });

  it("ukazuje všechna stálá piva se stylem, alkoholem, hořkostí a popisem", () => {
    render(<Home />);
    for (const beer of site.beers.items) {
      const card = document.getElementById(beerId(beer.slug));
      expect(card, `chybí pivo ${beer.name}`).not.toBeNull();
      expect(within(card as HTMLElement).getByRole("heading", { name: named(beer.name) })).toBeTruthy();
      const text = plain(card);
      expect(text).toContain(beer.style);
      expect(text).toContain(beer.description);
      // alkohol a hořkost jsou hodnoty v seznamu údajů
      const figures = [...(card as HTMLElement).querySelectorAll("dd")].map(plain);
      expect(figures).toContain(spaces(formatAbv(beer.abv)));
      expect(figures.some((figure) => new RegExp(`^${beer.ibu}\\b`).test(figure))).toBe(true);
    }
  });

  it("má sekce, na které vede navigace", () => {
    render(<Home />);
    const nav = screen.getAllByRole("navigation")[0];
    for (const item of site.nav) {
      expect(within(nav).getAllByRole("link", { name: named(item.label) }).length).toBeGreaterThan(0);
      expect(document.getElementById(item.href.slice(1)), `chybí sekce ${item.href}`).not.toBeNull();
    }
  });

  it("každý odkaz na stránce, který skáče na kotvu, má kam skočit", () => {
    render(<Home />);
    const anchors = screen
      .getAllByRole("link")
      .map((a) => a.getAttribute("href") ?? "")
      .filter((href) => href.startsWith("#") && href.length > 1);
    expect(anchors.length).toBeGreaterThanOrEqual(site.nav.length);
    for (const href of anchors) {
      expect(document.getElementById(href.slice(1)), `odkaz ${href} nikam nevede`).not.toBeNull();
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
    const link = screen.getByRole("link", { name: named(site.beers.seasonal.linkLabel) });
    expect(link.getAttribute("href")).toBe(site.contact.instagram.url);
  });

  it("upozorňuje, že alkohol není pro mladší 18 let", () => {
    const { container } = render(<Home />);
    expect(plain(container)).toContain(site.footer.legal);
  });
});

describe("otevřeno právě teď", () => {
  it("v prohlížeči řekne, že je otevřeno, a označí dnešní řádek otevírací doby", () => {
    vi.useFakeTimers({ toFake: ["Date"], now: openingMoment() });
    const { container } = render(<Home />);
    const status = container.querySelector('#obsah .stav[data-open="true"]');
    expect(plain(status)).toMatch(/^Otevřeno · \S/);
    expect(container.querySelectorAll("#navstivte [data-today]")).toHaveLength(1);
  });

  it("předem vygenerovaná stránka stav ani dnešní den neobsahuje, aby nezastaraly", () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).not.toContain('class="stav"');
    expect(html).not.toContain("data-today");
  });

  it("záhlaví plakátu drží stavu místo podle nejdelšího, jaký může vyjít", () => {
    const { container } = render(<Home />);
    const place = container.querySelector<HTMLElement>(".plakat-stav");
    const longest = longestStatusText(site.visit.hours.rules);
    expect(longest).toMatch(/^(Otevřeno|Zavřeno)/);
    expect(place?.dataset.nejdelsi).toBe(longest);
    expect(place?.closest<HTMLElement>(".plakat-zahlavi")?.style.getPropertyValue("--stav-znaku")).toBe(String(longest.length));
  });
});

describe("navigace na mobilu", () => {
  it("menu se otevře tlačítkem a zavře výběrem odkazu", () => {
    render(<Home />);
    const toggle = screen.getByRole("button", { name: named(site.ui.menu) });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");

    const menu = document.getElementById(toggle.getAttribute("aria-controls") ?? "");
    expect(menu).not.toBeNull();
    fireEvent.click(within(menu as HTMLElement).getAllByRole("link")[0]);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });
});
