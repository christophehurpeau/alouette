import { describe, expect, it } from "vitest";
import {
  edgesBelowHeader,
  hasChrome,
  headerConsumedEdges,
} from "./screenChrome.ts";

describe("hasChrome", () => {
  it("is false for a slot rendering nothing", () => {
    expect(hasChrome(undefined)).toBe(false);
    expect(hasChrome(null)).toBe(false);
    expect(hasChrome(false)).toBe(false);
    expect(hasChrome(true)).toBe(false);
    expect(hasChrome("")).toBe(false);
    expect(hasChrome([])).toBe(false);
    expect(hasChrome([null, false, ["", undefined]])).toBe(false);
  });

  it("is true for a rendered slot", () => {
    expect(hasChrome("Header")).toBe(true);
    expect(hasChrome(0)).toBe(true);
    expect(hasChrome({ type: "div", props: {}, key: null })).toBe(true);
    expect(hasChrome([null, ["", "Header"]])).toBe(true);
  });
});

describe("edgesBelowHeader", () => {
  it("leaves the top edge to the header", () => {
    expect(edgesBelowHeader(["top", "bottom", "left"], true)).toEqual([
      "bottom",
      "left",
    ]);
  });

  it("keeps every edge without a header", () => {
    expect(edgesBelowHeader(["top", "bottom"], false)).toEqual([
      "top",
      "bottom",
    ]);
  });
});

describe("headerConsumedEdges", () => {
  it("leaves the top edge to a header owning it", () => {
    expect(headerConsumedEdges(true)).toEqual([]);
  });

  it("consumes the top edge a native header overlay covers", () => {
    expect(headerConsumedEdges(false)).toEqual(["top"]);
  });
});
