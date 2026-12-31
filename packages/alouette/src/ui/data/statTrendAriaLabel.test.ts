import { describe, expect, it } from "vitest";
import { statTrendAriaLabel } from "./statTrendAriaLabel.ts";

describe("statTrendAriaLabel", () => {
  it("says the direction, the label and the verdict", () => {
    expect(
      statTrendAriaLabel({
        direction: "up",
        sentiment: "positive",
        label: "12% vs last month",
      }),
    ).toBe("up 12% vs last month, positive");
  });

  it("keeps the verdict independent from the direction", () => {
    expect(
      statTrendAriaLabel({
        direction: "down",
        sentiment: "positive",
        label: "0.4 pts",
      }),
    ).toBe("down 0.4 pts, positive");
  });

  it("gives no verdict on a neutral trend", () => {
    expect(
      statTrendAriaLabel({
        direction: "flat",
        sentiment: "neutral",
        label: "0% vs last month",
      }),
    ).toBe("flat 0% vs last month");
  });
});
