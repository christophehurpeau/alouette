import { describe, expect, it, vi } from "vitest";
import {
  type CommitTagsParams,
  addsSeparator,
  commitTags,
  splitTags,
} from "./inputTagsDraft.ts";

function commit(
  params: Partial<CommitTagsParams> & Pick<CommitTagsParams, "text">,
): ReturnType<typeof commitTags> {
  return commitTags({
    values: [],
    maxValues: undefined,
    allowDuplicates: false,
    validate: undefined,
    ...params,
  });
}

describe("splitTags", () => {
  it("splits on commas and newlines, trims and drops the empty values", () => {
    expect(splitTags(" ui, design system\r\nreact,,\n , web ")).toEqual([
      "ui",
      "design system",
      "react",
      "web",
    ]);
  });

  it("finds no value in a blank text", () => {
    expect(splitTags("  , \n")).toEqual([]);
  });
});

describe("addsSeparator", () => {
  it("is true for a comma typed and a list pasted", () => {
    expect(addsSeparator("ui", "ui,")).toBe(true);
    expect(addsSeparator("", "ui\nweb")).toBe(true);
  });

  it("is false while a rejected list is edited", () => {
    expect(addsSeparator("ada@, bob", "ada@a, bob")).toBe(false);
    expect(addsSeparator("ada@, bob", "ada@ bob")).toBe(false);
  });
});

describe("commitTags", () => {
  it("adds the values of the text after the current ones", () => {
    expect(commit({ text: "web, native", values: ["ui"] })).toEqual({
      values: ["ui", "web", "native"],
      rejectedText: "",
      rejection: null,
    });
  });

  it("refuses a value already there, but adds a repeated one once", () => {
    expect(commit({ text: "ui, web, web", values: ["ui"] })).toEqual({
      values: ["ui", "web"],
      rejectedText: "ui",
      rejection: { reason: "duplicate", value: "ui" },
    });
  });

  it("keeps every duplicate with allowDuplicates", () => {
    expect(
      commit({ text: "ui, web, web", values: ["ui"], allowDuplicates: true }),
    ).toEqual({
      values: ["ui", "ui", "web", "web"],
      rejectedText: "",
      rejection: null,
    });
  });

  it("refuses what validate rejects, given the values so far", () => {
    const validate = vi.fn((value: string) =>
      value.includes("@") ? undefined : `${value} is not an address.`,
    );
    expect(commit({ text: "a@b, c, d@e", validate })).toEqual({
      values: ["a@b", "d@e"],
      rejectedText: "c",
      rejection: { reason: "invalid", error: "c is not an address." },
    });
    expect(validate.mock.calls.map(([value]) => value)).toEqual([
      "a@b",
      "c",
      "d@e",
    ]);
  });

  it("refuses what is over maxValues", () => {
    expect(commit({ text: "b, c, d", values: ["a"], maxValues: 2 })).toEqual({
      values: ["a", "b"],
      rejectedText: "c, d",
      rejection: { reason: "full", maxValues: 2 },
    });
  });

  it("says why the first of the refused values was", () => {
    expect(
      commit({ text: "a, b, c", values: ["a"], maxValues: 2 }).rejection,
    ).toEqual({ reason: "duplicate", value: "a" });
  });
});
