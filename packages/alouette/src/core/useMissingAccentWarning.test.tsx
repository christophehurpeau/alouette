import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import type { ReactNode } from "react";
import type { AlouetteScopedTheme } from "./AlouetteConfig.ts";
import type { MissingAccentWarningParams } from "./useMissingAccentWarning.ts";

// Each accent is warned of once: a fresh module per test.
const loadNative = async () => {
  const { useMissingAccentWarning } =
    await import("./useMissingAccentWarning.ts");
  return useMissingAccentWarning;
};
const loadWeb = async () => {
  const { useMissingAccentWarning } =
    await import("./useMissingAccentWarning.web.ts");
  return useMissingAccentWarning;
};

const renderWarning = (
  useWarning: (params: MissingAccentWarningParams) => void,
  params: MissingAccentWarningParams,
): void => {
  function Probe(): ReactNode {
    useWarning(params);
    return null;
  }
  render(
    <>
      <Probe />
      <Probe />
    </>,
  );
};

const theme: AlouetteScopedTheme = "system_brand-opposed";

beforeEach(() => {
  vi.resetModules();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute("style");
  vi.restoreAllMocks();
});

describe("on native", () => {
  it("names once the accent the map lacks", async () => {
    renderWarning(await loadNative(), { theme, missing: true });
    expect(console.warn).toHaveBeenCalledTimes(1);
    expect(console.warn).toHaveBeenCalledWith(
      expect.stringContaining("no `brand-opposed` accent"),
    );
  });

  it("says nothing of a theme the map has", async () => {
    renderWarning(await loadNative(), { theme, missing: false });
    expect(console.warn).not.toHaveBeenCalled();
  });
});

describe("on web", () => {
  const declare = (name: string): void => {
    document.documentElement.style.setProperty(name, "#123456");
  };

  it("names once the accent a palette without marks lacks", async () => {
    declare("--color-surface");
    renderWarning(await loadWeb(), { theme });
    expect(console.warn).toHaveBeenCalledTimes(1);
  });

  it("says nothing of a palette that has it", async () => {
    declare("--color-surface");
    declare("--color-mark-brand-opposed");
    renderWarning(await loadWeb(), { theme });
    expect(console.warn).not.toHaveBeenCalled();
  });

  it("says nothing of an accent every palette has, nor without a palette", async () => {
    renderWarning(await loadWeb(), { theme });
    declare("--color-surface");
    renderWarning(await loadWeb(), { theme: "light_danger" });
    expect(console.warn).not.toHaveBeenCalled();
  });
});
