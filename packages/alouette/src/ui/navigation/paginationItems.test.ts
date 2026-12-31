import { describe, expect, it } from "vitest";
import { paginationCollapse, paginationItems } from "./paginationItems.ts";

function show(page: number, pageCount: number, siblingCount = 1): string {
  return paginationItems({ page, pageCount, siblingCount })
    .map((item) => (typeof item === "number" ? item : "…"))
    .join(" ");
}

describe("paginationItems", () => {
  it.each([
    [1, 1, "1"],
    [2, 3, "1 2 3"],
    [4, 7, "1 2 3 4 5 6 7"],
  ])(
    "shows every page when they fit: %i of %i",
    (page, pageCount, expected) => {
      expect(show(page, pageCount)).toBe(expected);
    },
  );

  it.each([
    [1, "1 2 3 4 5 … 12"],
    [4, "1 2 3 4 5 … 12"],
    [5, "1 … 4 5 6 … 12"],
    [8, "1 … 7 8 9 … 12"],
    [9, "1 … 8 9 10 11 12"],
    [12, "1 … 8 9 10 11 12"],
  ])("elides around page %i of 12", (page, expected) => {
    expect(show(page, 12)).toBe(expected);
  });

  it.each([
    [0, 5, "1 … 5 … 12"],
    [2, 6, "1 … 4 5 6 7 8 … 12"],
    [2, 5, "1 2 3 4 5 6 7 … 12"],
  ])("shows %i siblings around page %i", (siblingCount, page, expected) => {
    expect(show(page, 12, siblingCount)).toBe(expected);
  });

  it.each([0, 1, 2, 3])(
    "keeps the item count and elides two pages or more with %i siblings",
    (siblingCount) => {
      const pageCount = 30;
      for (let page = 1; page <= pageCount; page++) {
        const items = paginationItems({ page, pageCount, siblingCount });
        expect(items).toHaveLength(2 * siblingCount + 5);
        expect(items).toContain(page);
        expect(items[0]).toBe(1);
        expect(items.at(-1)).toBe(pageCount);
        for (const [index, item] of items.entries()) {
          if (typeof item === "number") continue;
          const before = items[index - 1] as number;
          const after = items[index + 1] as number;
          expect(after - before).toBeGreaterThan(2);
        }
      }
    },
  );
});

describe("paginationCollapse", () => {
  it.each([
    [1, 1, "none"],
    [4, 1, "none"],
    [5, 1, "sm"],
    [12, 1, "sm"],
    [1200, 1, "md"],
    [12, 2, "md"],
    [40, 5, "lg"],
  ])("%i pages with %i siblings: %s", (pageCount, siblingCount, expected) => {
    expect(paginationCollapse({ pageCount, siblingCount })).toBe(expected);
  });
});
