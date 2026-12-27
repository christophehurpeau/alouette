import { describe, expect, it } from "vitest";
import { createDateTextFormat } from "./dateText.ts";

describe("dateText", () => {
  it.each([
    ["fr-FR", "27/12/2026", "DD/MM/YYYY"],
    ["en-US", "12/27/2026", "MM/DD/YYYY"],
    ["de-DE", "27.12.2026", "DD.MM.YYYY"],
    ["sv-SE", "2026-12-27", "YYYY-MM-DD"],
    ["bg-BG", "27.12.2026", "DD.MM.YYYY"],
    ["th-TH", "27/12/2026", "DD/MM/YYYY"],
    ["ar-EG", "27/12/2026", "DD/MM/YYYY"],
  ])("writes and reads a date in %s", (locale, text, placeholder) => {
    const format = createDateTextFormat(locale);
    expect(format.format("2026-12-27")).toBe(text);
    expect(format.parse(text)).toBe("2026-12-27");
    expect(format.placeholder).toBe(placeholder);
  });

  it.each(["7/4/2026", "07 04 2026", "07-04-26", "07042026", "070426"])(
    "reads %s in the order of the locale",
    (text) => {
      expect(createDateTextFormat("fr-FR").parse(text)).toBe("2026-04-07");
      expect(createDateTextFormat("en-US").parse(text)).toBe("2026-07-04");
    },
  );

  it("reads an ISO date in any locale", () => {
    expect(createDateTextFormat("en-US").parse("2026-04-07")).toBe(
      "2026-04-07",
    );
  });

  it("expands a two-digit year to the nearest past or coming one", () => {
    const { parse } = createDateTextFormat("fr-FR");
    expect(parse("01/01/85")).toBe("1985-01-01");
    expect(parse("01/01/30")).toBe("2030-01-01");
  });

  it.each(["", "31/02/2026", "12/2026", "tomorrow", "1/1/202", "27/12/2026 x"])(
    "rejects %j",
    (text) => {
      expect(createDateTextFormat("fr-FR").parse(text)).toBeNull();
    },
  );
});
