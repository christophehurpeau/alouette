import { describe, expect, it } from "vitest";
import { admitFiles, remainingCapacity } from "./admitFiles.ts";
import type { PickedFile } from "./pickedFile.ts";

const held: PickedFile[] = [
  { id: "stored", name: "stored.pdf", uri: "https://example.com/stored.pdf" },
];
const pdf = { name: "cv.pdf", size: 1000, mimeType: "application/pdf" };
const png = { name: "photo.png", size: 5000, mimeType: "image/png" };

const namesOf = (files: readonly PickedFile[]): string[] =>
  files.map(({ name }) => name);

describe("remainingCapacity", () => {
  it("has no bound without a maximum", () => {
    expect(remainingCapacity(12, undefined)).toBe(Number.POSITIVE_INFINITY);
  });

  it("counts what is left, never below zero", () => {
    expect(remainingCapacity(1, 3)).toBe(2);
    expect(remainingCapacity(3, 3)).toBe(0);
    expect(remainingCapacity(4, 3)).toBe(0);
  });

  it("always has room in a field of one file", () => {
    expect(remainingCapacity(1, 1)).toBe(1);
  });
});

describe("admitFiles", () => {
  it("adds the files after the ones held, each with its own id", () => {
    const { files, refusals } = admitFiles({
      files: held,
      candidates: [pdf, pdf],
    });
    expect(namesOf(files)).toEqual(["stored.pdf", "cv.pdf", "cv.pdf"]);
    expect(new Set(files.map(({ id }) => id)).size).toBe(3);
    expect(refusals).toEqual([]);
  });

  it("replaces the file of a field of one", () => {
    const { files, refusals } = admitFiles({
      files: held,
      candidates: [pdf, png],
      maxFiles: 1,
    });
    expect(namesOf(files)).toEqual(["cv.pdf"]);
    expect(refusals).toEqual([{ reason: "count", names: ["photo.png"] }]);
  });

  it("keeps the file of a field of one when the next is refused", () => {
    const { files } = admitFiles({
      files: held,
      candidates: [png],
      accept: ["application/pdf"],
      maxFiles: 1,
    });
    expect(files).toBe(held);
  });

  it("groups the refused files by reason", () => {
    const { files, refusals } = admitFiles({
      files: [],
      candidates: [
        { name: "Documents", isFolder: true, mimeType: "" },
        png,
        { ...pdf, name: "book.pdf", size: 1001 },
        { ...pdf, name: "scan.pdf", size: 9000 },
        pdf,
        { ...pdf, name: "second.pdf" },
      ],
      accept: ["application/pdf"],
      maxSizeBytes: 1000,
      maxFiles: 1,
    });
    expect(namesOf(files)).toEqual(["cv.pdf"]);
    expect(refusals).toEqual([
      { reason: "folder", names: ["Documents"] },
      { reason: "type", names: ["photo.png"] },
      { reason: "size", names: ["book.pdf", "scan.pdf"] },
      { reason: "count", names: ["second.pdf"] },
    ]);
  });

  it("admits a file whose size is unknown", () => {
    const { files } = admitFiles({
      files: [],
      candidates: [{ name: "a.jpg" }],
      maxSizeBytes: 1,
    });
    expect(namesOf(files)).toEqual(["a.jpg"]);
  });

  it("leaves out a type the browser does not know", () => {
    const { files } = admitFiles({
      files: [],
      candidates: [{ name: "a.bin", mimeType: "" }],
    });
    expect(files[0]?.mimeType).toBeUndefined();
  });
});
