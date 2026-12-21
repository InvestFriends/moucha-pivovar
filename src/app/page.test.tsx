import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import Home from "./page";

afterEach(cleanup);

describe("úvodní stránka", () => {
  it("ukazuje všechna čtyři stálá piva", () => {
    render(<Home />);
    for (const name of ["Moucha 11°", "Temná Moucha", "Brána IPA", "Moucha Weizen"]) {
      expect(screen.getByRole("heading", { name })).toBeTruthy();
    }
  });

  it("má sekce, na které vede navigace", () => {
    const { container } = render(<Home />);
    const nav = screen.getByRole("navigation");
    const targets = within(nav)
      .getAllByRole("link")
      .map((a) => a.getAttribute("href"))
      .filter((href): href is string => !!href && href.length > 1);
    expect(targets.length).toBeGreaterThanOrEqual(4);
    for (const href of targets) {
      expect(container.querySelector(href), `chybí sekce ${href}`).not.toBeNull();
    }
  });

  it("odkazuje na e-mail a Instagram pivovaru", () => {
    render(<Home />);
    const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href") ?? "");
    expect(hrefs.some((h) => h.startsWith("mailto:"))).toBe(true);
    expect(hrefs.some((h) => h.includes("instagram.com"))).toBe(true);
  });
});

describe("navigace na mobilu", () => {
  it("menu se otevře tlačítkem a zavře výběrem odkazu", () => {
    render(<Home />);
    const nav = screen.getByRole("navigation");
    const count = () => within(nav).getAllByRole("link", { name: "Kontakt" }).length;
    expect(count()).toBe(1);

    fireEvent.click(within(nav).getByRole("button", { name: "Menu" }));
    expect(count()).toBe(2);

    fireEvent.click(within(nav).getAllByRole("link", { name: "Kontakt" })[1]);
    expect(count()).toBe(1);
  });
});
