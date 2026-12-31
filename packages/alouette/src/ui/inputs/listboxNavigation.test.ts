import { describe, expect, it } from "vitest";
import {
  findListboxOption,
  moveListboxCursor,
  toggleAllListboxValues,
} from "./listboxNavigation.ts";

const apple = { label: "Apple", value: "apple" };
const apricot = { label: "Apricot", value: "apricot" };
const banana = { label: "Banana", value: "banana", disabled: true };
const cherry = { label: "Cherry", value: "cherry" };
const durian = { label: "Durian", value: "durian", disabled: true };

const fruits = [apple, banana, apricot, cherry, durian];
const manyFruits = Array.from({ length: 25 }, (_, index) => ({
  label: `Fruit ${index}`,
  value: String(index),
}));

describe("moveListboxCursor", () => {
  it("skips the disabled options", () => {
    expect(moveListboxCursor(fruits, 0, "next")).toBe(2);
    expect(moveListboxCursor(fruits, 2, "previous")).toBe(0);
    expect(moveListboxCursor(fruits, 0, "last")).toBe(3);
    expect(moveListboxCursor([banana, apple], 1, "first")).toBe(1);
  });

  it("stops at the two ends", () => {
    expect(moveListboxCursor(fruits, 0, "previous")).toBe(0);
    expect(moveListboxCursor(fruits, 3, "next")).toBe(3);
  });

  it("starts from the end the step comes from", () => {
    expect(moveListboxCursor(fruits, -1, "next")).toBe(0);
    expect(moveListboxCursor(fruits, -1, "previous")).toBe(3);
  });

  it("moves by pages, up to the last enabled option", () => {
    expect(moveListboxCursor(manyFruits, 2, "nextPage")).toBe(12);
    expect(moveListboxCursor(manyFruits, 20, "nextPage")).toBe(24);
    expect(moveListboxCursor(manyFruits, 4, "previousPage")).toBe(0);
    expect(moveListboxCursor(fruits, 0, "nextPage")).toBe(3);
  });

  it("has nowhere to go in a list without an enabled option", () => {
    expect(moveListboxCursor([], -1, "next")).toBe(-1);
    expect(moveListboxCursor([banana, durian], -1, "first")).toBe(-1);
  });
});

describe("findListboxOption", () => {
  it("goes through the matches of a repeated character, wrapping", () => {
    expect(findListboxOption(fruits, -1, "a")).toBe(0);
    expect(findListboxOption(fruits, 0, "a")).toBe(2);
    expect(findListboxOption(fruits, 2, "A")).toBe(0);
    expect(findListboxOption(fruits, 0, "aa")).toBe(2);
  });

  it("stays on the current option while a longer text matches it", () => {
    expect(findListboxOption(fruits, 0, "ap")).toBe(0);
    expect(findListboxOption(fruits, 0, "apr")).toBe(2);
  });

  it("ignores the disabled options and finds nothing else", () => {
    expect(findListboxOption(fruits, 0, "b")).toBe(-1);
    expect(findListboxOption([], -1, "a")).toBe(-1);
  });
});

describe("toggleAllListboxValues", () => {
  it("adds the enabled options that are missing", () => {
    expect(toggleAllListboxValues(fruits, ["apricot"])).toEqual([
      "apricot",
      "apple",
      "cherry",
    ]);
  });

  it("clears the enabled options once all are selected", () => {
    expect(
      toggleAllListboxValues(fruits, ["banana", "apple", "apricot", "cherry"]),
    ).toEqual(["banana"]);
  });
});
