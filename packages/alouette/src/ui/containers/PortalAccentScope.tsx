import type { ReactNode } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { NeutralButtonsContext } from "../../core/NeutralButtonsContext";
import type { StableAccentScopeProps } from "./StableAccentScope";
import { StableAccentScope } from "./StableAccentScope";

export interface PortalAccentScopeProps {
  /**
   * Forces light or dark on the content, with or without an `accent`. Defaults
   * to the mode around the portal in the React tree.
   */
  mode?: StableAccentScopeProps["mode"];
  /** Unset, the accent around the portal is kept. `neutral` drops it. */
  accent?: AccentOrNeutral;
  children?: ReactNode;
}

/**
 * Theme scope for content an app renders through a portal, which on web leaves
 * the themed DOM subtree: the mode, the accent and the density are applied
 * again inside it. `Modal` and `Popover` already do it.
 */
export function PortalAccentScope({
  mode,
  accent,
  children,
}: PortalAccentScopeProps): ReactNode {
  // Native has no portal: `ScopedTheme` pushes the theme's merged variables
  // through context, which crosses the React tree wherever the host renders it.
  // The web build applies the base mode first (`PortalAccentScope.web.tsx`).
  return (
    <NeutralButtonsContext value={false}>
      <StableAccentScope mode={mode} accent={accent}>
        {children}
      </StableAccentScope>
    </NeutralButtonsContext>
  );
}
