import { expect, it } from "vitest";
import { haveResetKeysChanged } from "./haveResetKeysChanged.ts";

it("ignores a new array holding the same keys", () => {
  expect(haveResetKeysChanged(["a", 1, Number.NaN], ["a", 1, Number.NaN])).toBe(
    false,
  );
  expect(haveResetKeysChanged(undefined, undefined)).toBe(false);
  expect(haveResetKeysChanged(undefined, [])).toBe(false);
});

it("sees a key that changed, was added, removed or moved", () => {
  expect(haveResetKeysChanged(["a"], ["b"])).toBe(true);
  expect(haveResetKeysChanged(["a"], ["a", undefined])).toBe(true);
  expect(haveResetKeysChanged(["a", "b"], ["a"])).toBe(true);
  expect(haveResetKeysChanged(["a", "b"], ["b", "a"])).toBe(true);
});

it("compares objects by identity", () => {
  const filter = { state: "open" };
  expect(haveResetKeysChanged([filter], [filter])).toBe(false);
  expect(haveResetKeysChanged([filter], [{ state: "open" }])).toBe(true);
});
