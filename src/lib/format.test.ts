import { describe, expect, it } from "vitest";
import {
  formatAbv,
  formatDays,
  formatDaysLong,
  formatTime,
  formatTimeRange,
  formatTimeRangeLong,
  ordinal,
  typo,
} from "./format";

const NBSP = "\u00a0";

describe("česká typografie", () => {
  it("váže jednopísmenné předložky a spojky k dalšímu slovu", () => {
    expect(typo("Vaříme pivo s charakterem v srdci Braníku")).toBe(
      `Vaříme pivo s${NBSP}charakterem v${NBSP}srdci Braníku`,
    );
    expect(typo("čokolády a sušeného ovoce")).toBe(`čokolády a${NBSP}sušeného ovoce`);
  });

  it("zvládne dvě krátká slova za sebou a začátek věty", () => {
    expect(typo("pivo a k tomu chleba")).toBe(`pivo a${NBSP}k${NBSP}tomu chleba`);
    expect(typo("V Braníku")).toBe(`V${NBSP}Braníku`);
  });

  it("neoddělí číslo od slova za ním", () => {
    expect(typo("osoby mladší 18 let")).toBe(`osoby mladší 18${NBSP}let`);
  });

  it("nechá na pokoji slova, která krátkým písmenem jen končí", () => {
    expect(typo("pivo s pěnou a chuť")).toBe(`pivo s${NBSP}pěnou a${NBSP}chuť`);
    expect(typo("Citra a Mosaic")).toBe(`Citra a${NBSP}Mosaic`);
    expect(typo("IPA pivo")).toBe("IPA pivo");
  });
});

describe("čísla, dny a časy", () => {
  it("pořadová čísla píše na dvě místa", () => {
    expect(ordinal(0)).toBe("01");
    expect(ordinal(8)).toBe("09");
    expect(ordinal(11)).toBe("12");
    expect(ordinal(99)).toBe("100");
  });

  it("píše obsah alkoholu s desetinnou čárkou a pevnou mezerou", () => {
    expect(formatAbv(4.5)).toBe(`4,5${NBSP}%`);
    expect(formatAbv(5)).toBe(`5,0${NBSP}%`);
  });

  it("spojuje po sobě jdoucí dny do rozsahu", () => {
    expect(formatDays([1, 2, 3, 4])).toBe("Po–Čt");
    expect(formatDays([5, 6])).toBe("Pá–So");
    expect(formatDays([7])).toBe("Ne");
    expect(formatDays([1, 3, 5, 6, 7])).toBe("Po, St, Pá–Ne");
    expect(formatDays([4, 2, 3])).toBe("Út–Čt");
  });

  it("umí dny vypsat slovy", () => {
    expect(formatDaysLong([1, 2, 3, 4])).toBe("pondělí až čtvrtek");
    expect(formatDaysLong([5, 6])).toBe("pátek a sobota");
    expect(formatDaysLong([7])).toBe("neděle");
  });

  it("čas píše bez úvodní nuly", () => {
    expect(formatTime("09:30")).toBe("9:30");
    expect(formatTime("14:00")).toBe("14:00");
    expect(formatTimeRange("12:00", "24:00")).toBe("12:00–24:00");
    expect(formatTimeRangeLong("09:30", "24:00")).toBe("od 9:30 do 24:00");
  });
});
