import type { ReactNode } from "react";
import {
  type SafeAreaEdge,
  useSafeAreaTopOverlayHeight,
} from "../../core/SafeAreaEdgesContext";

/**
 * Whether a `header` / `footer` slot renders anything. `null`, `undefined`,
 * booleans, `""` and arrays of those render nothing, so a conditional slot
 * (`header={signedIn && <AppHeader />}`, `header={name && <AppHeader />}`)
 * keeps the layout of a screen without one: the top inset padded, the screen's
 * own ground. An element counts even if its component renders `null`.
 */
export function hasChrome(slot: ReactNode): boolean {
  if (Array.isArray(slot)) return slot.some(hasChrome);
  return slot != null && slot !== "" && typeof slot !== "boolean";
}

/**
 * Whether a header scrolled with the content pads the top inset itself. A
 * native header laid over the screen (a `SafeAreaScope` `topOverlayHeight`)
 * already covers the status bar: the content then clears that overlay as it
 * does without a header, and the header pads nothing.
 */
export function useHeaderOwnsTopInset(withHeader: boolean): boolean {
  const topOverlayHeight = useSafeAreaTopOverlayHeight();
  return withHeader && topOverlayHeight === 0;
}

/**
 * The edges a scrolled page pads around its content: a header scrolled with it
 * that owns the top inset (`useHeaderOwnsTopInset`) pads it itself, so its
 * ground bleeds under the status bar.
 */
export function edgesBelowHeader(
  edges: readonly SafeAreaEdge[],
  headerOwnsTopInset: boolean,
): readonly SafeAreaEdge[] {
  return headerOwnsTopInset ? edges.filter((edge) => edge !== "top") : edges;
}

const noEdges: readonly SafeAreaEdge[] = [];
const topEdge: readonly SafeAreaEdge[] = ["top"];

/**
 * The edges the header slot's `SafeAreaScope` declares consumed: the top one
 * when a native header overlay already covers it, so an `AppHeader` pads
 * nothing more.
 */
export function headerConsumedEdges(
  headerOwnsTopInset: boolean,
): readonly SafeAreaEdge[] {
  return headerOwnsTopInset ? noEdges : topEdge;
}
