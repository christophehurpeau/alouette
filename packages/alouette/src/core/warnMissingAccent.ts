import type { AlouetteScopedTheme } from "./AlouetteConfig";
import { getThemeAccent } from "./ThemeContext";

const warnedAccents = new Set<string>();

/** Once per accent: a list renders the same one many times. */
export function warnMissingAccent(theme: AlouetteScopedTheme): void {
  const accent = getThemeAccent(theme);
  if (accent === undefined || warnedAccents.has(accent)) return;
  warnedAccents.add(accent);
  console.warn(
    `alouette: the palette of this app has no \`${accent}\` accent, so the colors around it are kept. Generate the palette again with \`writeTheme\` (alouette/theme-generator).`,
  );
}
