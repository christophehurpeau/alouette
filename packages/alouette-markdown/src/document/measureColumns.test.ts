import { describe, expect, it } from "vitest";
import { measureColumns } from "./measureColumns.ts";

describe("measureColumns", () => {
  it("measures the longest line and the longest word of each column", () => {
    expect(
      measureColumns([
        ["Option", "What it does"],
        ["retries", "How many times\na message is sent"],
      ]),
    ).toEqual([
      { weight: 7, longestWord: 7 },
      { weight: 17, longestWord: 7 },
    ]);
  });

  it("measures a very long cell", () => {
    expect(measureColumns([["a ".repeat(300_000)]])).toEqual([
      { weight: 40, longestWord: 1 },
    ]);
  });

  it("caps a column of prose, and keeps an empty one", () => {
    expect(measureColumns([["a ".repeat(50), ""], ["b"]])).toEqual([
      { weight: 40, longestWord: 1 },
      { weight: 3, longestWord: 0 },
    ]);
  });
});
