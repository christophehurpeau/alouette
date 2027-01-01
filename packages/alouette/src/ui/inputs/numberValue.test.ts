import { describe, expect, it } from "vitest";
import {
  clampNumber,
  countDecimals,
  formatNumber,
  parseNumber,
  readDecimalSeparator,
  stepNumber,
} from "./numberValue.ts";

describe("countDecimals", () => {
  it.each([
    [3, 0],
    [-0.25, 2],
    [1e-7, 7],
    [1.5e-7, 8],
    [1e21, 0],
  ])("%d has %d decimals", (value, decimals) => {
    expect(countDecimals(value)).toBe(decimals);
  });
});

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

describe("parseNumber", () => {
  it.each([
    ["42", 42],
    [" 1 000 ", 1000],
    ["1.5", 1.5],
    ["1,5", 1.5],
    [",5", 0.5],
    ["5.", 5],
    ["-3", -3],
    ["+3", 3],
    ["-0", 0],
  ])("reads %j as %d", (text, value) => {
    expect(parseNumber(text)).toBe(value);
  });

  it.each(["", " ", "-", ".", "abc", "12px", "1,234.5", "1e5", "Infinity"])(
    "does not read %j",
    (text) => {
      expect(parseNumber(text)).toBeNull();
    },
  );

  it("does not read a number too large to be finite", () => {
    expect(parseNumber("9".repeat(400))).toBeNull();
  });
});

describe("clampNumber", () => {
  it("keeps a value between its bounds, either of them optional", () => {
    expect(clampNumber(5, {})).toBe(5);
    expect(clampNumber(-5, { min: 0 })).toBe(0);
    expect(clampNumber(5, { max: 3 })).toBe(3);
    expect(clampNumber(2, { min: 0, max: 3 })).toBe(2);
  });
});

describe("stepNumber", () => {
  it("adds decimal steps without binary noise", () => {
    expect(stepNumber({ value: 0.2, step: 0.1, count: 1 })).toBe(0.3);
    expect(stepNumber({ value: 0.3, step: 0.1, count: -1 })).toBe(0.2);
    expect(stepNumber({ value: 0.1, step: 0.1, count: 2 })).toBe(0.3);
    expect(stepNumber({ value: 1.25, step: 0.5, count: 1 })).toBe(1.75);
  });

  it("moves by several steps, and stops at the bounds", () => {
    expect(stepNumber({ value: 1, step: 2, count: 10 })).toBe(21);
    expect(stepNumber({ value: 1, step: 2, count: 10, max: 10 })).toBe(10);
    expect(stepNumber({ value: 1, step: 2, count: -10, min: 0 })).toBe(0);
  });

  it("goes through 0, never -0", () => {
    expect(stepNumber({ value: -1, step: 1, count: 1 })).toBe(0);
    expect(stepNumber({ value: 0.1, step: 0.1, count: -1 })).toBe(0);
  });

  it("keeps steps too small for toFixed", () => {
    expect(stepNumber({ value: 1e-101, step: 1e-101, count: 1 })).toBe(2e-101);
  });

  it("stays finite, at the bound or at the value it started from", () => {
    const step = 1e308;
    expect(stepNumber({ value: 1e308, step, count: 1 })).toBe(1e308);
    expect(stepNumber({ value: -1e308, step, count: -1 })).toBe(-1e308);
    expect(stepNumber({ value: 1e308, step, count: 1, max: 1.5e308 })).toBe(
      1.5e308,
    );
  });

  it("starts an empty field at 0, or at the bound closest to it", () => {
    expect(stepNumber({ value: null, step: 1, count: 1 })).toBe(0);
    expect(stepNumber({ value: null, step: 1, count: 1, min: 1 })).toBe(1);
    expect(stepNumber({ value: null, step: 1, count: -1, max: -5 })).toBe(-5);
  });
});
