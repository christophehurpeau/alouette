import { describe, expect, it } from "vitest";
import { getNeighborIndex, moveItem } from "./reorder.ts";

const items = ["a", "b", "c", "d"];

describe("moveItem", () => {
  it("moves an item down and up, shifting those in between", () => {
    expect(moveItem(items, 0, 2)).toEqual(["b", "c", "a", "d"]);
    expect(moveItem(items, 3, 1)).toEqual(["a", "d", "b", "c"]);
  });

  it("leaves the given list untouched", () => {
    moveItem(items, 0, 3);
    expect(items).toEqual(["a", "b", "c", "d"]);
  });

  it("answers the same list when nothing moves", () => {
    expect(moveItem(items, 1, 1)).toBe(items);
    expect(moveItem(items, 0, -1)).toBe(items);
    expect(moveItem(items, 3, 4)).toBe(items);
    expect(moveItem(items, 7, 0)).toBe(items);
  });
});

describe("getNeighborIndex", () => {
  it("prefers the item that takes the place", () => {
    expect(getNeighborIndex(3, 0)).toBe(1);
    expect(getNeighborIndex(3, 2)).toBe(1);
  });

  it("is undefined when nothing is left", () => {
    expect(getNeighborIndex(1, 0)).toBeUndefined();
  });
});
