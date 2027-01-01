import { describe, expect, it } from "vitest";
import { parseNumber } from "../ui/inputs/numberValue.ts";
import { formatNumber, readDecimalSeparator } from "./formatNumber.ts";

describe("formatNumber", () => {
  it.each([
    [0, "0"],
    [-12.5, "-12.5"],
    [1000, "1000"],
    [1.5e-7, "0.00000015"],
    [-1.5e-7, "-0.00000015"],
    [1e-101, `0.${"0".repeat(100)}1`],
    [1e21, `1${"0".repeat(21)}`],
    [-1.25e21, `-125${"0".repeat(19)}`],
  ])("writes %d as %s, which is read back", (value, text) => {
    expect(formatNumber(value)).toBe(text);
    expect(parseNumber(text)).toBe(value);
  });

  it.each([
    [2.5, "2,5"],
    [-1234.25, "-1234,25"],
    [1.5e-7, "0,00000015"],
    [1000, "1000"],
  ])("writes %d with a comma as %s, which is read back", (value, text) => {
    expect(formatNumber(value, ",")).toBe(text);
    expect(parseNumber(text)).toBe(value);
  });
});

describe("readDecimalSeparator", () => {
  it.each([
    [undefined, "."],
    ["en-US", "."],
    ["fr-FR", ","],
    ["de-DE", ","],
    ["de-CH", "."],
  ])("reads the separator of %s as %s", (locale, separator) => {
    expect(readDecimalSeparator(locale)).toBe(separator);
  });
});
