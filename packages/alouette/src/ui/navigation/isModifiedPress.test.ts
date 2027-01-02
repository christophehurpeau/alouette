import { expect, test } from "vitest";
import type { GestureResponderEvent } from "react-native";
import { isModifiedPress } from "./isModifiedPress.ts";

function press(event: object): GestureResponderEvent {
  return event as GestureResponderEvent;
}

test.each(["ctrlKey", "metaKey", "shiftKey"])("a click with %s", (key) => {
  expect(isModifiedPress(press({ [key]: true }))).toBe(true);
});

test("a plain click", () => {
  const event = { ctrlKey: false, metaKey: false, shiftKey: false };
  expect(isModifiedPress(press(event))).toBe(false);
});

test("a native press, without keys", () => {
  expect(isModifiedPress(press({ nativeEvent: {} }))).toBe(false);
});
