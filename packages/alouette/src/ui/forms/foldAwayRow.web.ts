import type { ComponentRef } from "react";
import type { View as RNView } from "react-native";
import { animationDurationsMs } from "../../animationDurationsMs";
import { createInertCopy } from "../containers/createInertCopy";
import { foldingRowClassName, unfoldClassName } from "./foldingRowClassName";

/**
 * To call right before the row is removed: an inert copy folds away in its
 * place. A copy rather than the row kept mounted: its fields are bound to an
 * index, which belongs to the next row, or to none, from the removal on.
 *
 * The copy sits among nodes React owns, which it never looks at: React inserts
 * next to its own nodes, and takes the copy away with their parent.
 */
export function foldAwayRow(row: ComponentRef<typeof RNView>): void {
  const rowNode = row as unknown as HTMLElement;
  const { node, restoreScroll } = createInertCopy(rowNode);
  node.classList.remove(unfoldClassName);
  node.classList.add(...foldingRowClassName.split(" "), "animate-disclose-out");
  rowNode.before(node);
  restoreScroll();
  setTimeout(() => {
    node.remove();
  }, animationDurationsMs.disclose);
}
