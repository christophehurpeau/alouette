import { describe, expect, it } from "vitest";
import {
  lineBreakOf,
  withLineBreaks,
  withoutCarriageReturns,
} from "./lineBreaks.ts";

describe("line breaks", () => {
  it.each(["one\r\ntwo\r\n", "one\ntwo\n", "one", "", "\ntwo"])(
    "gives %j back as it was",
    (text) => {
      const inEditor = withoutCarriageReturns(text);
      expect(inEditor).not.toContain("\r");
      expect(withLineBreaks(inEditor, lineBreakOf(text))).toBe(text);
    },
  );
});
