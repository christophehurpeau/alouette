import { describe, expect, it } from "vitest";
import { matchesAccept } from "./matchesAccept.ts";

const photo = { name: "Photo.JPG", mimeType: "image/jpeg" };

describe("matchesAccept", () => {
  it("accepts any file without a rule", () => {
    expect(matchesAccept(photo, undefined)).toBe(true);
    expect(matchesAccept(photo, [])).toBe(true);
    expect(matchesAccept(photo, ["*/*"])).toBe(true);
  });

  it("matches a MIME type, whatever its case", () => {
    expect(matchesAccept(photo, ["image/png", "Image/JPEG"])).toBe(true);
    expect(matchesAccept(photo, ["image/png"])).toBe(false);
  });

  it("matches a wildcard on the whole type", () => {
    expect(matchesAccept(photo, ["image/*"])).toBe(true);
    expect(matchesAccept(photo, ["video/*"])).toBe(false);
    expect(
      matchesAccept({ name: "a", mimeType: "imagery/x" }, ["image/*"]),
    ).toBe(false);
  });

  it("matches an extension, whatever its case", () => {
    expect(matchesAccept(photo, [".jpg"])).toBe(true);
    expect(matchesAccept(photo, [".png"])).toBe(false);
    expect(matchesAccept({ name: "README.md", mimeType: "" }, [".MD"])).toBe(
      true,
    );
  });

  it("refuses a type the browser does not know, trusts one the system left out", () => {
    expect(matchesAccept({ name: "a.bin", mimeType: "" }, ["image/*"])).toBe(
      false,
    );
    expect(matchesAccept({ name: "a.bin" }, ["image/*"])).toBe(true);
    expect(matchesAccept({ name: "a.bin" }, [".png"])).toBe(false);
  });
});
