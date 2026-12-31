import { createContext, use } from "react";
import type { AccentOrNeutral } from "./AlouetteConfig";
import { ThemeContext, getThemeAccent } from "./ThemeContext";

/**
 * Set by a container whose ground is accented (`Message`) around its actions,
 * with a neutral scope: a button without an `accent` is neutral there, where
 * an accented `tonal` one would dissolve into the ground. A portal unsets it:
 * its content is on a ground of its own.
 */
export const NeutralButtonsContext = createContext(false);

/** An `AccentScope` nearer than the container wins. */
export function useButtonDefaultAccent(): AccentOrNeutral | undefined {
  const areNeutral = use(NeutralButtonsContext);
  const inheritedAccent = getThemeAccent(use(ThemeContext));
  return inheritedAccent ?? (areNeutral ? "neutral" : undefined);
}
