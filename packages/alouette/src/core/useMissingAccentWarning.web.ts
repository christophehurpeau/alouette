import { useEffect } from "react";
import { getThemeAccent } from "./ThemeContext";
import type { MissingAccentWarningParams } from "./useMissingAccentWarning";
import { warnMissingAccent } from "./warnMissingAccent";

/**
 * On web an unknown theme is an unknown class, and the accent around it is
 * inherited without a word. The marks came with these accents: a palette that
 * declares none on the root was generated before them.
 */
export function useMissingAccentWarning({
  theme,
}: MissingAccentWarningParams): void {
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const accent = getThemeAccent(theme);
    if (!accent?.startsWith("brand-")) return;
    const root = getComputedStyle(document.documentElement);
    const hasPalette = root.getPropertyValue("--color-surface") !== "";
    if (hasPalette && root.getPropertyValue(`--color-mark-${accent}`) === "") {
      warnMissingAccent(theme);
    }
  }, [theme]);
}
