import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { site } from "@/lib/content";
import NotFound from "./not-found";

afterEach(cleanup);

const plain = (node: Element | null) => (node?.textContent ?? "").replace(/\u00a0/g, " ");

describe("stránka pro neexistující adresu", () => {
  it("řekne, že stránka není, a nabídne cestu zpět na úvod", () => {
    render(<NotFound />);
    const heading = screen.getByRole("heading", { level: 1 });
    expect(plain(heading)).toBe(site.notFound.heading);
    expect(screen.getByRole("link", { name: site.notFound.back }).getAttribute("href")).toBe("/");
    expect(screen.getByRole("link", { name: site.name }).getAttribute("href")).toBe("/");
  });
});
