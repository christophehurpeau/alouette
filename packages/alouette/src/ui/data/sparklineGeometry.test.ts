import { describe, expect, it } from "vitest";
import {
  type SparklineGeometryOptions,
  buildAreaPath,
  buildLinePath,
  computeSparklineGeometry,
  domainRatio,
  sparklineDomain,
} from "./sparklineGeometry.ts";

function compute(
  data: SparklineGeometryOptions["data"],
  options?: Partial<SparklineGeometryOptions>,
): ReturnType<typeof computeSparklineGeometry> {
  return computeSparklineGeometry({
    data,
    width: 106,
    height: 26,
    inset: 3,
    showLast: false,
    ...options,
  });
}

describe("sparklineDomain", () => {
  it("is the data's own by default", () => {
    expect(sparklineDomain([4, -2, 9])).toEqual({ min: -2, max: 9 });
  });

  it("takes each bound given on its own", () => {
    expect(sparklineDomain([4, 9], 0)).toEqual({ min: 0, max: 9 });
    expect(sparklineDomain([4, 9], undefined, 20)).toEqual({ min: 4, max: 20 });
  });
});

describe("domainRatio", () => {
  it("goes from the bottom to the top of the domain", () => {
    expect(domainRatio(0, 0, 10)).toBe(0);
    expect(domainRatio(5, 0, 10)).toBe(0.5);
    expect(domainRatio(10, 0, 10)).toBe(1);
  });

  it("keeps a value out of the domain on its edge", () => {
    expect(domainRatio(-5, 0, 10)).toBe(0);
    expect(domainRatio(15, 0, 10)).toBe(1);
  });

  it("centers a domain without height", () => {
    expect(domainRatio(7, 7, 7)).toBe(0.5);
    expect(domainRatio(7, 9, 7)).toBe(0.5);
  });
});

describe("path builders", () => {
  it("draws straight segments", () => {
    expect(
      buildLinePath([
        { x: 0, y: 5 },
        { x: 10, y: 0 },
        { x: 20, y: 2.5 },
      ]),
    ).toBe("M0 5L10 0L20 2.5");
  });

  it("closes the area on the bottom", () => {
    expect(
      buildAreaPath(
        [
          { x: 0, y: 5 },
          { x: 10, y: 0 },
        ],
        20,
      ),
    ).toBe("M0 5L10 0L10 20L0 20Z");
  });

  it("builds nothing from no point", () => {
    expect(buildLinePath([])).toBe("");
    expect(buildAreaPath([], 20)).toBe("");
  });
});

describe("computeSparklineGeometry", () => {
  it("scales the series into the box, inside the inset", () => {
    expect(compute([10, 20, 15])).toEqual({
      linePath: "M3 23L53 3L103 13",
      areaPath: "M3 23L53 3L103 13L103 23L3 23Z",
      isolatedPoints: [],
      markedPoint: undefined,
    });
  });

  it("scales by a shared domain", () => {
    expect(compute([10, 20], { min: 0, max: 40 }).linePath).toBe(
      "M3 18L103 13",
    );
  });

  it("keeps a value out of the domain in the box", () => {
    expect(compute([-50, 90], { min: 0, max: 40 }).linePath).toBe(
      "M3 23L103 3",
    );
  });

  it("centers a flat series", () => {
    expect(compute([7, 7, 7]).linePath).toBe("M3 13L53 13L103 13");
  });

  it("draws a single point as a centered dot", () => {
    expect(compute([7])).toEqual({
      linePath: "",
      areaPath: "",
      isolatedPoints: [{ x: 53, y: 13 }],
      markedPoint: { x: 53, y: 13 },
    });
  });

  it("draws nothing from an empty series or one without a value", () => {
    const nothing = {
      linePath: "",
      areaPath: "",
      isolatedPoints: [],
      markedPoint: undefined,
    };
    expect(compute([], { showLast: true })).toEqual(nothing);
    expect(compute([null, Number.NaN], { showLast: true })).toEqual(nothing);
  });

  it("breaks the line on null and non-finite values", () => {
    const { linePath, areaPath } = compute([0, 10, null, Number.NaN, 10, 0]);
    expect(linePath).toBe("M3 23L23 3M83 3L103 23");
    expect(areaPath).toBe("M3 23L23 3L23 23L3 23ZM83 3L103 23L103 23L83 23Z");
    expect(compute([0, Infinity, 10]).linePath).toBe("");
  });

  it("keeps a value between two gaps as a point", () => {
    const { linePath, isolatedPoints } = compute([0, 10, null, 5, null]);
    expect(linePath).toBe("M3 23L28 3");
    expect(isolatedPoints).toEqual([{ x: 78, y: 13 }]);
  });

  it("marks the latest known value", () => {
    expect(compute([0, 10, 5], { showLast: true }).markedPoint).toEqual({
      x: 103,
      y: 13,
    });
    expect(compute([0, 10, null], { showLast: true }).markedPoint).toEqual({
      x: 53,
      y: 3,
    });
  });

  it("stays finite in a box smaller than its inset", () => {
    expect(compute([0, 10], { width: 4, height: 4 }).linePath).toBe("M3 3L3 3");
  });
});
