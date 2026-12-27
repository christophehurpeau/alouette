import { describe, expect, it } from "vitest";
import { defaultFilePickerLabels } from "./defaultFilePickerLabels.ts";
import { describeRefusals } from "./describeRefusals.ts";

describe("describeRefusals", () => {
  it("writes one line per reason", () => {
    expect(
      describeRefusals(
        [
          { reason: "size", names: ["film.mov"] },
          { reason: "count", names: ["a.pdf", "b.pdf"] },
        ],
        defaultFilePickerLabels("file", 3),
        { maxFiles: 3, maxSizeBytes: 2 * 1024 * 1024 },
      ),
    ).toBe(
      "Larger than 2 MB: film.mov\nOnly 3 files can be added: a.pdf, b.pdf",
    );
  });

  it("counts the files past the third", () => {
    expect(
      describeRefusals(
        [{ reason: "type", names: ["a", "b", "c", "d", "e"] }],
        defaultFilePickerLabels("file", undefined),
        {},
      ),
    ).toBe("Type not accepted: a, b, c +2");
  });
});
