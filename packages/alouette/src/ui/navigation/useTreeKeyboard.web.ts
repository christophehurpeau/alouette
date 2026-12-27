import { type ComponentRef, useEffect, useEffectEvent, useState } from "react";
import type { View as RNView } from "react-native";
import {
  isTreeKey,
  resolveSiblingPositions,
  resolveTreeStep,
} from "./treeNavigation";
import type { TreeRef, UseTreeKeyboardParams } from "./useTreeKeyboard";

const hiddenSelector = '[aria-hidden="true"]';

function setAttribute(element: HTMLElement, name: string, value: string): void {
  if (element.getAttribute(name) !== value) element.setAttribute(name, value);
}

/**
 * Makes the tree one Tab stop (the row holding the focus, else the selected
 * one, else the first enabled one) and moves between its visible rows with the
 * keys of the WAI-ARIA tree pattern. Moving never selects: Enter and Space
 * press the row.
 *
 * As in `useRovingFocus`, what depends on the rendered order (the tab stop,
 * each row's place among its siblings) is read from the DOM and kept on it: a
 * component may render any number of `TreeItem`s, which React's `children`
 * cannot count.
 */
export function useTreeKeyboard({ onToggle }: UseTreeKeyboardParams): TreeRef {
  const [treeNode, setTreeNode] = useState<ComponentRef<typeof RNView> | null>(
    null,
  );
  const toggle = useEffectEvent(onToggle);

  useEffect(() => {
    const tree = treeNode as HTMLElement | null;
    if (!tree) return undefined;

    // The rows of a collapsing item stay mounted while they animate out.
    const isLeaving = (item: HTMLElement): boolean => {
      const hidden = item.closest(hiddenSelector);
      return hidden !== null && tree.contains(hidden);
    };
    const readItems = (): HTMLElement[] => [
      ...tree.querySelectorAll<HTMLElement>('[role="treeitem"]'),
    ];
    const readVisibleItems = (): HTMLElement[] =>
      readItems().filter((item) => !isLeaving(item));
    const readLevel = (item: HTMLElement): number =>
      Number(item.getAttribute("aria-level"));
    const isDisabled = (item: HTMLElement): boolean =>
      item.getAttribute("aria-disabled") === "true";

    const applyItemAttributes = (): void => {
      const visibleItems = readVisibleItems();
      const positions = resolveSiblingPositions(visibleItems.map(readLevel));
      for (const [index, item] of visibleItems.entries()) {
        const place = positions[index];
        if (!place) continue;
        setAttribute(item, "aria-posinset", String(place.position));
        setAttribute(item, "aria-setsize", String(place.setSize));
      }

      const enabledItems = visibleItems.filter((item) => !isDisabled(item));
      const tabStop =
        enabledItems.find((item) => item === document.activeElement) ??
        enabledItems.find(
          (item) => item.getAttribute("aria-selected") === "true",
        ) ??
        enabledItems[0];
      for (const item of readItems()) {
        setAttribute(item, "tabindex", item === tabStop ? "0" : "-1");
      }
    };

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (!isTreeKey(event.key)) return;
      const items = readVisibleItems();
      const current = items.indexOf(event.target as HTMLElement);
      if (current === -1) return;
      event.preventDefault();
      const step = resolveTreeStep(
        items.map((item) => {
          const expanded = item.getAttribute("aria-expanded");
          return {
            level: readLevel(item),
            expanded: expanded === null ? undefined : expanded === "true",
            disabled: isDisabled(item),
          };
        }),
        current,
        event.key,
      );
      if (step === undefined) return;
      const item = items[step.index];
      if (step.type === "focus") {
        item?.focus();
        return;
      }
      const value = item?.dataset.treeValue;
      if (value !== undefined) toggle(value);
    };

    applyItemAttributes();
    const observer = new MutationObserver(applyItemAttributes);
    observer.observe(tree, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["aria-selected", "aria-disabled", "aria-hidden"],
    });
    tree.addEventListener("keydown", onKeyDown);
    // Focus leaving the tree hands the stop back to the selected row.
    tree.addEventListener("focusin", applyItemAttributes);
    tree.addEventListener("focusout", applyItemAttributes);
    return () => {
      observer.disconnect();
      tree.removeEventListener("keydown", onKeyDown);
      tree.removeEventListener("focusin", applyItemAttributes);
      tree.removeEventListener("focusout", applyItemAttributes);
    };
  }, [treeNode]);

  return setTreeNode;
}
