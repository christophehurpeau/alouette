import { type ComponentRef, useEffect, useState } from "react";
import type { View as RNView } from "react-native";
import type {
  RovingFocusGroupRef,
  RovingFocusItemRole,
} from "./useRovingFocus";

type Step = -1 | 1 | "first" | "last";

// WAI-ARIA: a radio group moves on all four arrows; a horizontal tab list on
// Left/Right, plus Home/End.
const stepsByRole: Record<
  RovingFocusItemRole,
  Partial<Record<string, Step>>
> = {
  radio: { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 },
  tab: { ArrowRight: 1, ArrowLeft: -1, Home: "first", End: "last" },
};

const selectedAttributeByRole: Record<RovingFocusItemRole, string> = {
  radio: "aria-checked",
  tab: "aria-selected",
};

function resolveIndex(step: Step, current: number, count: number): number {
  if (step === "first") return 0;
  if (step === "last") return count - 1;
  return (current + step + count) % count;
}

/**
 * Makes the group one Tab stop — the item holding the focus, else the selected
 * one, else the first enabled one — and moves between its enabled items with
 * the arrow keys, wrapping. Moving selects, as native radios and automatic tabs
 * do: through a click, so an item's own `onPress` (which replaces the group's
 * `onValueChange`) runs as it would on a press.
 *
 * The tab stop is kept on the DOM rather than through props: whether an item
 * is the first enabled one is only known from the rendered order. A mutation
 * observer re-applies it whenever an item's selected or disabled state changes,
 * react-native-web writing `tabindex` only when its own prop changes.
 */
export function useRovingFocus(
  itemRole: RovingFocusItemRole,
): RovingFocusGroupRef {
  const [groupNode, setGroupNode] = useState<ComponentRef<
    typeof RNView
  > | null>(null);

  useEffect(() => {
    const group = groupNode as HTMLElement | null;
    if (!group) return undefined;
    const selectedAttribute = selectedAttributeByRole[itemRole];
    const steps = stepsByRole[itemRole];

    const readEnabledItems = (): HTMLElement[] =>
      [...group.querySelectorAll<HTMLElement>(`[role="${itemRole}"]`)].filter(
        (item) => item.getAttribute("aria-disabled") !== "true",
      );
    const isSelected = (item: HTMLElement): boolean =>
      item.getAttribute(selectedAttribute) === "true";

    const applyTabStop = (): void => {
      const items = readEnabledItems();
      const tabStop =
        items.find((item) => item === document.activeElement) ??
        items.find(isSelected) ??
        items[0];
      for (const item of items) {
        const tabIndex = item === tabStop ? "0" : "-1";
        if (item.getAttribute("tabindex") !== tabIndex) {
          item.setAttribute("tabindex", tabIndex);
        }
      }
    };

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const step = steps[event.key];
      if (step === undefined) return;
      const items = readEnabledItems();
      const current = items.indexOf(event.target as HTMLElement);
      if (current === -1) return;
      event.preventDefault();
      const item = items[resolveIndex(step, current, items.length)];
      if (!item) return;
      item.focus();
      // An item already selected is left alone: its own press may do
      // something else (ColorModePicker's chip toggles the system lock).
      if (!isSelected(item)) item.click();
    };

    applyTabStop();
    const observer = new MutationObserver(applyTabStop);
    observer.observe(group, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [selectedAttribute, "aria-disabled"],
    });
    group.addEventListener("keydown", onKeyDown);
    // Focus leaving the group hands the stop back to the selected item.
    group.addEventListener("focusin", applyTabStop);
    group.addEventListener("focusout", applyTabStop);
    return () => {
      observer.disconnect();
      group.removeEventListener("keydown", onKeyDown);
      group.removeEventListener("focusin", applyTabStop);
      group.removeEventListener("focusout", applyTabStop);
    };
  }, [groupNode, itemRole]);

  return setGroupNode;
}
