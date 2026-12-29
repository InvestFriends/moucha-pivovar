import { describe, expect, it } from "vitest";
import { lastVisible } from "./use-current-section";

const order = ["#piva", "#o-nas", "#navstivte", "#kontakt"];

describe("lastVisible", () => {
  it("bez viditelného oddílu nevrací nic", () => {
    expect(lastVisible(order, new Set())).toBeNull();
  });

  it("vrací jediný viditelný oddíl", () => {
    expect(lastVisible(order, new Set(["#o-nas"]))).toBe("#o-nas");
  });

  it("ze dvou viditelných platí ten, který je na stránce později", () => {
    expect(lastVisible(order, new Set(["#navstivte", "#o-nas"]))).toBe("#navstivte");
  });

  it("oddíly mimo navigaci přehlíží", () => {
    expect(lastVisible(order, new Set(["#jinde"]))).toBeNull();
  });
});
