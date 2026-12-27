import { describe, expect, it } from "vitest";
import { findTextRanges } from "./findTextRanges.ts";

function found(text: string, query: string | readonly string[]): string[] {
  return findTextRanges(text, query).map(({ start, end }) =>
    text.slice(start, end),
  );
}

describe("findTextRanges", () => {
  it("finds every occurrence, whatever the case", () => {
    expect(findTextRanges("Design a design system", "DESIGN")).toEqual([
      { start: 0, end: 6 },
      { start: 9, end: 15 },
    ]);
  });

  it("finds nothing for an empty query, an empty term or no term", () => {
    expect(findTextRanges("Alouette", "")).toEqual([]);
    expect(findTextRanges("Alou ette", "  ")).toEqual([]);
    expect(findTextRanges("Alouette", [])).toEqual([]);
    expect(findTextRanges("Alouette", ["", " "])).toEqual([]);
    expect(findTextRanges("", "a")).toEqual([]);
  });

  it("searches a string as a whole and trims it", () => {
    expect(found("Alouette design system", "design system")).toEqual([
      "design system",
    ]);
    expect(found("Alouette design system", "system design")).toEqual([]);
    expect(found("Alouette design system", " design ")).toEqual(["design"]);
  });

  describe("accents", () => {
    it("ignores them on both sides", () => {
      expect(found("Un café crème", "cafe")).toEqual(["café"]);
      expect(found("Un cafe creme", "CRÈME")).toEqual(["creme"]);
    });

    it("maps back over a text written with combining marks", () => {
      const text = "Un cafe\u0301 cre\u0300me".normalize("NFD");
      expect(findTextRanges(text, "cafe")).toEqual([{ start: 3, end: 8 }]);
      expect(found(text, "crème")).toEqual(["cre\u0300me"]);
      expect(found("Un café crème", "creme".normalize("NFD"))).toEqual([
        "crème",
      ]);
    });

    it("never cuts a letter from its mark", () => {
      expect(found("e\u0301te\u0301", "t")).toEqual(["t"]);
      expect(found("e\u0301te\u0301", "e")).toEqual(["e\u0301", "e\u0301"]);
    });

    it("finds nothing for a mark alone", () => {
      expect(findTextRanges("café", "\u0301")).toEqual([]);
    });
  });

  it("maps back when folding changes the length", () => {
    expect(found("Die Straße dort", "STRASSE")).toEqual(["Straße"]);
    expect(findTextRanges("Straße dort", "dort")).toEqual([
      { start: 7, end: 11 },
    ]);
    expect(found("Straße", "s")).toEqual(["S", "ß"]);
    expect(found("İstanbul hotels", "istanbul")).toEqual(["İstanbul"]);
    expect(findTextRanges("İİ hotels", "hotels")).toEqual([
      { start: 3, end: 9 },
    ]);
  });

  it("folds the final sigma", () => {
    expect(found("ΟΔΟΣ οδός", "οδος")).toEqual(["ΟΔΟΣ", "οδός"]);
  });

  it("keeps letters that only decompose apart", () => {
    expect(found("がか", "か")).toEqual(["か"]);
    expect(found("か\u3099か", "が")).toEqual(["か\u3099"]);
    expect(found("한하", "하")).toEqual(["하"]);
  });

  it("keeps characters outside the basic plane whole", () => {
    expect(found("ship 🚀 it", "🚀")).toEqual(["🚀"]);
    expect(findTextRanges("🚀 ship", "ship")).toEqual([{ start: 3, end: 7 }]);
    expect(found("a ❤\uFE0F b", "❤")).toEqual(["❤\uFE0F"]);
  });

  describe("several terms", () => {
    it("orders the ranges by place, not by term", () => {
      expect(found("Alouette design system", ["system", "alou"])).toEqual([
        "Alou",
        "system",
      ]);
    });

    it("merges overlapping, nested and adjacent ranges", () => {
      expect(found("design", ["desi", "sign"])).toEqual(["design"]);
      expect(found("design", ["design", "sig"])).toEqual(["design"]);
      expect(found("design", ["des", "ign"])).toEqual(["design"]);
      expect(found("nana", "na")).toEqual(["nana"]);
    });
  });

  it("takes a regular expression's characters literally", () => {
    expect(found("a.b (c+) [d] \\w $1", ".")).toEqual(["."]);
    expect(found("a.b (c+) [d] \\w $1", "(c+)")).toEqual(["(c+)"]);
    expect(found("a.b (c+) [d] \\w $1", ["[d]", "\\w", "$1"])).toEqual([
      "[d]",
      "\\w",
      "$1",
    ]);
    expect(findTextRanges("aaaa", "a*")).toEqual([]);
  });

  it("stays linear on a long text", () => {
    const text = "a".repeat(200_000);
    expect(findTextRanges(text, "a")).toEqual([{ start: 0, end: 200_000 }]);
    expect(findTextRanges(text, `${"a".repeat(50)}b`)).toEqual([]);
  });
});
