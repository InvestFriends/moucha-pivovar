import { describe, expect, it } from "vitest";
import { site } from "./content";
import { sectionNumber } from "./numbering";

describe("číslování oddílů", () => {
  it("čísluje oddíly podle pořadí v navigaci", () => {
    const nav = [{ href: "#piva" }, { href: "#o-nas" }, { href: "#kontakt" }];
    expect(sectionNumber(nav, "#piva")).toBe("01");
    expect(sectionNumber(nav, "#kontakt")).toBe("03");
    expect(sectionNumber(nav, "#jinde")).toBeNull();
  });

  it("každá položka navigace webu dostane své číslo", () => {
    expect(site.nav.map((item) => sectionNumber(site.nav, item.href))).toEqual(
      site.nav.map((_, index) => String(index + 1).padStart(2, "0")),
    );
  });
});
