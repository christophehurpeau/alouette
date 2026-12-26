import { describe, expect, it } from "vitest";
import { Text } from "@codemirror/state";
import { createValueEcho } from "./valueEcho.ts";

const doc = (text: string): Text => Text.of(text.split("\n"));

describe("createValueEcho", () => {
  it("knows a value given back late, while typing goes on", () => {
    const echo = createValueEcho("");
    echo.reported(doc("a"));
    echo.reported(doc("ab"));
    expect(echo.isFromApp("a")).toBe(false);
    // the same render again, for another prop
    expect(echo.isFromApp("a")).toBe(false);
    echo.reported(doc("abc"));
    // a render may skip some
    expect(echo.isFromApp("abc")).toBe(false);
  });

  it("knows the app's own change, a text typed before included", () => {
    const echo = createValueEcho("");
    echo.reported(doc("a"));
    echo.reported(doc("ab"));
    expect(echo.isFromApp("ab")).toBe(false);
    expect(echo.isFromApp("a")).toBe(true);
    echo.reported(doc("a\nb"));
    expect(echo.isFromApp("A\nB")).toBe(true);
  });
});
