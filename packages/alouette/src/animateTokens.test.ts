import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const coreCss = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "core.css"),
  "utf8",
);

describe("animate tokens", () => {
  it("spells out the delay and the count before a fill mode, for react-native-css", () => {
    const tokens = [...coreCss.matchAll(/--animate-[\w-]+:([^;]+);/g)].map(
      ([, value = ""]) => value.replaceAll(/\s+/g, " ").trim(),
    );
    const filled = tokens.filter((value) => value.endsWith("forwards"));

    expect(filled).not.toHaveLength(0);
    for (const value of filled) {
      expect(value).toMatch(/ 0s 1 forwards$/);
    }
  });
});
