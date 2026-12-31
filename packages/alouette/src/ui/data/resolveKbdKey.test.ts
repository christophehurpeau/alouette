import { describe, expect, it } from "vitest";
import { resolveKbdKey } from "./resolveKbdKey.ts";

describe("resolveKbdKey", () => {
  it("resolves Mod to the main modifier of the platform", () => {
    expect(resolveKbdKey("Mod", true)).toEqual({
      label: "Command",
      symbol: "⌘",
    });
    expect(resolveKbdKey("Mod", false)).toEqual({ label: "Ctrl" });
  });

  it("names the modifiers as each platform prints them", () => {
    expect(resolveKbdKey("Alt", true)).toEqual({
      label: "Option",
      symbol: "⌥",
    });
    expect(resolveKbdKey("Alt", false)).toEqual({ label: "Alt" });
  });

  it("draws the arrows as symbols on every platform", () => {
    const arrowUp = { label: "Up arrow", symbol: "↑" };
    expect(resolveKbdKey("ArrowUp", true)).toEqual(arrowUp);
    expect(resolveKbdKey("ArrowUp", false)).toEqual(arrowUp);
  });

  it("keeps any other key as it is", () => {
    expect(resolveKbdKey("K", true)).toEqual({ label: "K" });
  });

  it("translates the resolved key, not the name it was asked by", () => {
    const keyLabels = { Command: "Commande", Control: "Strg" };
    expect(resolveKbdKey("Mod", true, keyLabels)).toEqual({
      label: "Commande",
      symbol: "⌘",
    });
    expect(resolveKbdKey("Mod", false, keyLabels)).toEqual({ label: "Strg" });
  });
});
