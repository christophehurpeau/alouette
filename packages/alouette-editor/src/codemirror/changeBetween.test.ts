import { describe, expect, it } from "vitest";
import { changeBetween } from "./changeBetween.ts";

describe("changeBetween", () => {
  it("is the span between the common prefix and suffix", () => {
    expect(changeBetween("hello world", "hello brave world")).toEqual({
      from: 6,
      to: 6,
      insert: "brave ",
    });
    expect(changeBetween("aXb", "ab")).toEqual({ from: 1, to: 2, insert: "" });
  });

  it("is null when nothing changed", () => {
    expect(changeBetween("same", "same")).toBeNull();
  });

  it("does not let the prefix and suffix overlap on a repeated character", () => {
    expect(changeBetween("aa", "aaa")).toEqual({ from: 2, to: 2, insert: "a" });
  });
});
