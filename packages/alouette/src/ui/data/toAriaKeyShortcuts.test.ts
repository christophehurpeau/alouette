import { describe, expect, it } from "vitest";
import { toAriaKeyShortcuts } from "./toAriaKeyShortcuts.ts";

describe("toAriaKeyShortcuts", () => {
  it("resolves Mod to the modifier of the platform", () => {
    expect(toAriaKeyShortcuts(["Mod", "Shift", "F"], true)).toBe(
      "Meta+Shift+F",
    );
    expect(toAriaKeyShortcuts(["Mod", "Shift", "F"], false)).toBe(
      "Control+Shift+F",
    );
  });

  it("names the keys as KeyboardEvent.key does", () => {
    expect(toAriaKeyShortcuts(["Esc"], true)).toBe("Escape");
    expect(toAriaKeyShortcuts(["Mod", "+"], false)).toBe("Control+Plus");
    expect(toAriaKeyShortcuts(["Alt", "ArrowUp"], true)).toBe("Alt+ArrowUp");
  });
});
