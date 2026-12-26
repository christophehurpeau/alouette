import type { ReactNode } from "react";
import type { SafeAreaEdge } from "../../core/SafeAreaEdgesContext";

/**
 * Whether a `header` / `footer` slot renders anything. `null`, `undefined` and
 * booleans render nothing, so a conditional slot
 * (`header={signedIn && <AppHeader />}`) keeps the layout of a screen without
 * one: the top inset padded, the screen's own ground.
 */
export function hasChrome(slot: ReactNode): boolean {
  return slot != null && typeof slot !== "boolean";
}

/**
 * The edges a scrolled page pads around its content: a header scrolled with it
 * pads the top inset itself, so its ground bleeds under the status bar.
 */
export function edgesBelowHeader(
  edges: readonly SafeAreaEdge[],
  withHeader: boolean,
): readonly SafeAreaEdge[] {
  return withHeader ? edges.filter((edge) => edge !== "top") : edges;
}
