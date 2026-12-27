import { describe, expect, it } from "vitest";
import {
  integerAriaValue,
  ratioOfValue,
  snapValue,
  stepValue,
  valueAfterKey,
  valueAtRatio,
} from "./sliderValue.ts";

const percent = { min: 0, max: 100, step: 1 };
const opacity = { min: 0, max: 1, step: 0.1 };
const uneven = { min: 0, max: 10, step: 3 };

describe("snapValue", () => {
  it("goes to the closest step, counted from the minimum", () => {
    expect(snapValue(42.4, percent)).toBe(42);
    expect(snapValue(9, { min: 5, max: 25, step: 5 })).toBe(10);
    expect(snapValue(-7, { min: -10, max: 10, step: 4 })).toBe(-6);
  });

  it("stays in the range", () => {
    expect(snapValue(-3, percent)).toBe(0);
    expect(snapValue(180, percent)).toBe(100);
  });

  it("has the decimals of the step", () => {
    expect(snapValue(0.31, opacity)).toBe(0.3);
    expect(snapValue(3.1e-7, { min: 0, max: 1, step: 1e-7 })).toBe(3e-7);
  });

  it("reaches a maximum the steps miss", () => {
    expect(snapValue(9.8, uneven)).toBe(10);
    expect(snapValue(9.2, uneven)).toBe(9);
    expect(snapValue(5, { min: 0, max: 5, step: 8 })).toBe(5);
  });
});

describe("ratioOfValue and valueAtRatio", () => {
  it("are the two directions of one mapping", () => {
    expect(ratioOfValue(15, { min: 10, max: 30 })).toBe(0.25);
    expect(valueAtRatio(0.25, { min: 10, max: 30, step: 5 })).toBe(15);
  });

  it("keep a value or a point out of the track at its end", () => {
    expect(ratioOfValue(150, percent)).toBe(1);
    expect(valueAtRatio(-0.2, percent)).toBe(0);
    expect(valueAtRatio(1.3, uneven)).toBe(10);
  });

  it("put the thumb of an empty range at the start", () => {
    expect(ratioOfValue(5, { min: 5, max: 5 })).toBe(0);
  });
});

describe("stepValue", () => {
  it("moves by whole steps without drifting", () => {
    let value = 0;
    for (let count = 0; count < 7; count += 1) {
      value = stepValue(value, 1, opacity);
    }
    expect(value).toBe(0.7);
    expect(stepValue(0.3, -1, opacity)).toBe(0.2);
  });

  it("joins the next step from a value between two", () => {
    expect(stepValue(3, 1, { min: 0, max: 20, step: 5 })).toBe(5);
    expect(stepValue(8, -1, { min: 0, max: 20, step: 5 })).toBe(5);
    expect(stepValue(10, -1, uneven)).toBe(9);
    expect(stepValue(9, 1, uneven)).toBe(10);
  });

  it("stops at the ends", () => {
    expect(stepValue(100, 1, percent)).toBe(100);
    expect(stepValue(0, -1, percent)).toBe(0);
  });
});

describe("valueAfterKey", () => {
  it.each([
    ["ArrowRight", 51],
    ["ArrowUp", 51],
    ["ArrowLeft", 49],
    ["ArrowDown", 49],
    ["PageUp", 60],
    ["PageDown", 40],
    ["Home", 0],
    ["End", 100],
    ["Tab", undefined],
  ])("%s", (key, expected) => {
    expect(valueAfterKey(key, 50, percent)).toBe(expected);
  });

  it("moves by a step at least on a page key", () => {
    expect(valueAfterKey("PageUp", 1, { min: 1, max: 5, step: 1 })).toBe(2);
  });
});

describe("integerAriaValue", () => {
  it("keeps integers as they are", () => {
    expect(integerAriaValue(20, { min: 10, max: 30 }, "20 GB")).toEqual({
      "aria-valuemin": 10,
      "aria-valuemax": 30,
      "aria-valuenow": 20,
      "aria-valuetext": "20 GB",
    });
  });

  it("announces decimals by their text, over a percentage", () => {
    expect(integerAriaValue(0.5, { min: 0, max: 2 }, undefined)).toEqual({
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "aria-valuenow": 25,
      "aria-valuetext": "0.5",
    });
  });
});
