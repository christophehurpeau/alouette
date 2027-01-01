import { describe, expect, it } from "vitest";
import { getContrastRatio } from "../../config/utils/colorContrast.ts";
import { expandHex, getSwatchInk, isHexColor } from "./swatchInk.ts";

describe("getSwatchInk", () => {
  it("draws a dark ink on a light fill", () => {
    expect(getSwatchInk("#ffffff")).toBe("dark");
    expect(getSwatchInk("#fef9c3")).toBe("dark");
    expect(getSwatchInk("#facc15")).toBe("dark");
  });

  it("draws a light ink on a dark fill", () => {
    expect(getSwatchInk("#000000")).toBe("light");
    expect(getSwatchInk("#7c3aed")).toBe("light");
    expect(getSwatchInk("#1D4ED8")).toBe("light");
  });

  it("reads the short hex form", () => {
    expect(getSwatchInk("#fff")).toBe("dark");
    expect(getSwatchInk("#FE0")).toBe("dark");
    expect(getSwatchInk("#00f")).toBe("light");
  });

  it("clears the 3:1 non-text contrast on every gray", () => {
    for (let channel = 0; channel <= 255; channel += 1) {
      const gray = `#${channel.toString(16).padStart(2, "0").repeat(3)}`;
      const ink = getSwatchInk(gray) === "dark" ? "#262626" : "#ffffff";
      expect(getContrastRatio(ink, gray), gray).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("isHexColor", () => {
  it("accepts the two forms a swatch takes", () => {
    expect(isHexColor("#fff")).toBe(true);
    expect(isHexColor("#7C3aed")).toBe(true);
  });

  it("refuses a name, an empty value and the forms with an alpha", () => {
    for (const value of ["", "auto", "7c3aed", "#ff", "#7c3aed80", "#ggg"]) {
      expect(isHexColor(value), value).toBe(false);
    }
  });
});

describe("expandHex", () => {
  it("doubles each digit of the short form only", () => {
    expect(expandHex("#1aF")).toBe("#11aaFF");
    expect(expandHex("#7c3aed")).toBe("#7c3aed");
  });
});
