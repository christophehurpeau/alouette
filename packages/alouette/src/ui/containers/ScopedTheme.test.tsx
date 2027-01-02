import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import type { ThemeVariablesMap } from "../../core/NativeThemeVariablesContext.ts";
import { NativeThemeVariablesContext } from "../../core/NativeThemeVariablesContext.ts";
import { generateTheme } from "../../theme-generator/generateTheme.ts";
import { ScopedTheme } from "./ScopedTheme.tsx";

interface ProviderProps {
  value: Record<string, string>;
  children: ReactNode;
}

// The native provider, which merges over what it inherits, drawn as text.
vi.mock("nativewind", () => ({
  VariableContextProvider: ({ value, children }: ProviderProps): ReactNode => (
    <div data-testid="provider" data-accent={value["--color-accent"]}>
      {children}
    </div>
  ),
}));

const { themeVariables } = generateTheme();
const olderThemeVariables = Object.fromEntries(
  Object.entries(themeVariables).filter(([theme]) => !theme.includes("-")),
) as ThemeVariablesMap;

const accentOf = (map: ThemeVariablesMap): string | null => {
  render(
    <NativeThemeVariablesContext value={map}>
      <ScopedTheme theme="light_brand-near">text</ScopedTheme>
    </NativeThemeVariablesContext>,
  );
  expect(screen.getByText("text")).toBeTruthy();
  return screen.getByTestId("provider").dataset.accent ?? null;
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("ScopedTheme on native", () => {
  it("pushes the variables of the theme", () => {
    expect(accentOf(themeVariables)).toBe(
      themeVariables["light_brand-near"]["--color-accent"],
    );
  });

  it("pushes nothing over the accent around for a theme the map lacks", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(accentOf(olderThemeVariables)).toBeNull();
    expect(warn).toHaveBeenCalledTimes(1);
  });
});
