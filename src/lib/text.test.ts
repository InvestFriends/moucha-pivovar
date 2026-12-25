import { describe, expect, it } from "vitest";
import { balanceLines, namePrefix, posterLines, splitFirstSentence } from "./text";

/** Šířka řádku jako počet znaků: pro testy stačí. */
const length = (line: string) => [...line].length;

describe("názvy na plakátu", () => {
  it("najde, co v plném názvu předchází krátkému", () => {
    expect(namePrefix("Pivovar Moucha", "Moucha")).toBe("Pivovar");
    expect(namePrefix("Moucha", "Moucha")).toBe("");
    expect(namePrefix("Moucha a syn", "Moucha")).toBe("");
  });

  it("krátký název nechá na dvou řádcích: předpona a jméno", () => {
    expect(posterLines("Pivovar Moucha", "Moucha", length, 12)).toEqual(["Pivovar", "Moucha"]);
    expect(posterLines("Moucha", "Moucha", length, 12)).toEqual(["Moucha"]);
  });

  it("dlouhý název rozdělí tak, aby nejširší řádek byl co nejužší", () => {
    expect(posterLines("Pivovar U Tří lvů a jednorožce", "U Tří lvů a jednorožce", length, 12)).toEqual([
      "Pivovar",
      "U\u00a0Tří lvů",
      "a\u00a0jednorožce",
    ]);
  });

  it("název z jednoho dlouhého slova nedělí", () => {
    expect(posterLines("Minipivovarnictví", "Minipivovarnictví", length, 12)).toEqual(["Minipivovarnictví"]);
  });

  it("nedělí na víc než tři řádky", () => {
    const lines = posterLines("Jedna dva tři čtyři pět šest sedm osm devět deset", "Jedna dva tři čtyři pět šest sedm osm devět deset", length, 5);
    expect(lines).toHaveLength(3);
    expect(lines.join(" ")).toBe("Jedna dva tři čtyři pět šest sedm osm devět deset");
  });
});

describe("vyvážené řádky", () => {
  it("jednopísmennou spojku nenechá na konci řádku", () => {
    expect(balanceLines("Chmel a slad", 2, length)).toEqual(["Chmel", "a\u00a0slad"]);
  });

  it("nevrátí víc řádků, než kolik má text slov", () => {
    expect(balanceLines("Moucha", 3, length)).toEqual(["Moucha"]);
    expect(balanceLines("  ", 2, length)).toEqual([]);
  });
});

describe("první věta odstavce", () => {
  it("oddělí první větu od zbytku", () => {
    expect(splitFirstSentence("Moucha není jen pivovar. Je to místo, kde se potkáváme.")).toEqual([
      "Moucha není jen pivovar.",
      "Je to místo, kde se potkáváme.",
    ]);
  });

  it("zkratku ani číslo za tečkou za konec věty nepovažuje", () => {
    expect(splitFirstSentence("Vaříme od r. 2019 v Braníku.")).toEqual(["Vaříme od r. 2019 v Braníku.", ""]);
  });

  it("jednovětý text vrátí celý", () => {
    expect(splitFirstSentence("Pivo s charakterem")).toEqual(["Pivo s charakterem", ""]);
  });
});
