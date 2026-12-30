import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { createContext, createElement } from "react";

const TextAncestorContext = createContext(false);

interface HostProps {
  "aria-label"?: string;
  className?: string;
  children?: ReactNode;
}

vi.mock("react-native", () => ({
  Platform: { OS: "ios" },
  // oxlint-disable-next-line eslint-js/camelcase
  unstable_TextAncestorContext: TextAncestorContext,
  Text: ({ className, children }: HostProps) =>
    createElement(
      "span",
      { className },
      createElement(TextAncestorContext, { value: true }, children),
    ),
  View: ({ "aria-label": ariaLabel, className, children }: HostProps) =>
    createElement("div", { "aria-label": ariaLabel, className }, children),
}));

// AccentScope pulls in the NativeWind runtime, which can't be parsed here.
vi.mock("../containers/AccentScope", () => ({
  AccentScope: ({ children }: { children?: ReactNode }) => children,
}));

const { Kbd } = await import("./Kbd.tsx");
const { Text } = await import("../primitives/Text.tsx");

afterEach(cleanup);

describe("Kbd on native", () => {
  it("draws the symbols on its own, under the names of the keys", () => {
    render(createElement(Kbd, { keys: ["Mod", "K"] }));
    expect(screen.getByLabelText("Command K").textContent).toBe("⌘K");
  });

  it("names the keys inside a Text, whose runs take no accessible name", () => {
    const { container } = render(
      createElement(
        Text,
        undefined,
        "Press ",
        createElement(Kbd, { keys: ["Mod", "K"] }),
      ),
    );
    expect(container.textContent).toBe(
      "Press \u202FCommand\u202F\u00A0\u202FK\u202F",
    );
    expect(container.querySelector("div div")).toBeNull();
  });

  it("leaves no space to break a shortcut at inside a Text", () => {
    const { container } = render(
      createElement(
        Text,
        undefined,
        createElement(Kbd, { keys: ["Shift", "ArrowUp"] }),
      ),
    );
    expect(container.textContent).not.toContain(" ");
  });
});
