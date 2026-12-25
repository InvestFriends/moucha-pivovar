import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Kerned from "./Kerned";

const html = (text: string) => renderToStaticMarkup(<Kerned>{text}</Kerned>);
const textOnly = (markup: string) => markup.replace(/<[^>]+>/g, "");

describe("vyrovnání mezery za ď a ť v titulcích", () => {
  it("označí ď a ť uvnitř slova", () => {
    expect(html("Přijďte ochutnat")).toBe('Přij<span class="hacek">ď</span>te ochutnat');
    expect(html("šťastný")).toBe('š<span class="hacek">ť</span>astný');
  });

  it("na konci slova a v textu bez těchto písmen nic nemění", () => {
    expect(html("Pojď dál")).toBe("Pojď dál");
    expect(html("Naše piva")).toBe("Naše piva");
    expect(html("")).toBe("");
  });

  it("text zůstává stejný", () => {
    for (const text of ["Přijďte ochutnat", "Loďťka ďábla", "Moucha 11°"]) expect(textOnly(html(text))).toBe(text);
  });
});
