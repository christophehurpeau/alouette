import type { ReactNode } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { useCurrentColorMode } from "../../core/ThemeContext";
import { ScopedTheme } from "./ScopedTheme";

export interface AccentScopeProps {
  /**
   * Forces light or dark on the subtree. Ignored without an `accent`: pass
   * `accent="neutral"` with it to force the mode alone. Defaults to the
   * inherited mode.
   */
  mode?: "dark" | "light";
  /**
   * Unset, no scope is rendered and the inherited theme stays. `neutral` drops
   * an inherited accent. Setting or unsetting it remounts the subtree: an
   * accent that toggles takes a `StableAccentScope`.
   */
  accent?: AccentOrNeutral;
  children?: ReactNode;
}

export function AccentScope({
  mode: forcedMode,
  accent,
  children,
}: AccentScopeProps): ReactNode {
  const currentColorMode = useCurrentColorMode();
  if (!accent) {
    return children;
  }
  // ScopedTheme applies the accent theme's *resolved* variables (base mode + accent),
  // so a single scope works at any depth — no need to pre-apply the base mode.
  const mode = forcedMode ?? currentColorMode;
  return (
    <ScopedTheme theme={accent === "neutral" ? mode : `${mode}_${accent}`}>
      {children}
    </ScopedTheme>
  );
}
