import type { ReactNode } from "react";
import type {
  AccentOrNeutral,
  AlouetteScopedTheme,
  ColorModePreference,
} from "../../core/AlouetteConfig";
import {
  getThemeAccent,
  useCurrentColorMode,
  useCurrentScopedTheme,
} from "../../core/ThemeContext";
import { ScopedTheme } from "./ScopedTheme";

export interface StableAccentScopeProps {
  /**
   * Forces light or dark on the subtree, with or without an `accent`. Defaults
   * to the inherited mode.
   */
  mode?: "dark" | "light";
  /** Unset, the inherited accent is kept. `neutral` drops it. */
  accent?: AccentOrNeutral;
  children?: ReactNode;
}

export interface ResolveStableThemeParams {
  currentTheme: AlouetteScopedTheme;
  mode: ColorModePreference;
  accent: AccentOrNeutral | undefined;
}

/** Without an `accent`, the inherited accent is kept, in `mode`. */
export function resolveStableTheme({
  currentTheme,
  mode,
  accent,
}: ResolveStableThemeParams): AlouetteScopedTheme {
  if (accent === "neutral") return mode;
  const resolvedAccent = accent ?? getThemeAccent(currentTheme);
  return resolvedAccent ? `${mode}_${resolvedAccent}` : mode;
}

/**
 * Like `AccentScope`, but always keeps a `ScopedTheme` mounted: when `accent`
 * is unset it re-applies the inherited theme instead of dropping the wrapper.
 * Toggling `accent` (on hover, for instance) therefore only changes the theme,
 * and the subtree, with any focused input inside it, is never remounted. Prefer
 * `AccentScope` when the accent is fixed; reach for this only when it toggles.
 */
export function StableAccentScope({
  mode: forcedMode,
  accent,
  children,
}: StableAccentScopeProps): ReactNode {
  const currentTheme = useCurrentScopedTheme();
  const currentColorMode = useCurrentColorMode();

  const theme = resolveStableTheme({
    currentTheme,
    mode: forcedMode ?? currentColorMode,
    accent,
  });
  return <ScopedTheme theme={theme}>{children}</ScopedTheme>;
}
