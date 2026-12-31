import { type ComponentRef, useEffect, useState } from "react";
import type { View as RNView } from "react-native";
import type { OutlineRef } from "./useOutlineNavigation";

const getRows = (outline: HTMLElement): HTMLElement[] => [
  ...outline.querySelectorAll<HTMLElement>('[role="treeitem"]'),
];

const getLevel = (row: HTMLElement): number =>
  Number(row.getAttribute("aria-level"));

const isSelected = (row: HTMLElement): boolean =>
  row.getAttribute("aria-selected") === "true";

const getParentRow = (
  rows: readonly HTMLElement[],
  row: HTMLElement,
): HTMLElement | undefined =>
  rows
    .slice(0, rows.indexOf(row))
    .findLast((candidate) => getLevel(candidate) < getLevel(row));

const getScroller = (element: HTMLElement): HTMLElement | null => {
  for (
    let parent = element.parentElement;
    parent !== null;
    parent = parent.parentElement
  ) {
    if (/auto|scroll/u.test(getComputedStyle(parent).overflowY)) return parent;
  }
  return null;
};

/** What the row of the group covers at the top, when the app pins it. */
const getPinnedHeight = (
  rows: readonly HTMLElement[],
  row: HTMLElement,
): number => {
  const groupRow = rows
    .slice(0, rows.indexOf(row))
    .findLast((candidate) => getLevel(candidate) === 1);
  if (!groupRow) return 0;
  let frame = groupRow;
  while (frame.parentElement && !frame.parentElement.contains(row)) {
    frame = frame.parentElement;
  }
  const { position, top } = getComputedStyle(frame);
  return position === "sticky"
    ? frame.offsetHeight + (Number.parseFloat(top) || 0)
    : 0;
};

/**
 * Scrolls the least that shows the whole row, in the element around the outline
 * alone: `scrollIntoView` would move the page too, and stop under a pinned row.
 */
const reveal = (rows: readonly HTMLElement[], row: HTMLElement): void => {
  const scroller = getScroller(row);
  if (!scroller) return;
  const frame = scroller.getBoundingClientRect();
  const { top, bottom } = row.getBoundingClientRect();
  const hiddenAbove = frame.top + getPinnedHeight(rows, row) - top;
  if (hiddenAbove > 0) scroller.scrollTop -= hiddenAbove;
  else if (bottom > frame.bottom) scroller.scrollTop += bottom - frame.bottom;
};

/**
 * The keys of the WAI-ARIA tree: one Tab stop, up and down between the rows,
 * right and left to open and close a group or go in and out of it. A disabled
 * row is reached too, to be read. The Tab stop is kept on the DOM, as alouette's
 * roving groups do. Brings the row of `selectedPath` into view when it changes.
 */
export function useOutlineNavigation(selectedPath: string | null): OutlineRef {
  const [outlineNode, setOutlineNode] = useState<ComponentRef<
    typeof RNView
  > | null>(null);

  useEffect(() => {
    const outline = outlineNode as HTMLElement | null;
    if (!outline) return undefined;
    let lastFocused: HTMLElement | undefined;

    const applyTabStop = (): void => {
      const rows = getRows(outline);
      const focused = rows.find((row) => row === document.activeElement);
      if (focused) lastFocused = focused;
      const tabStop =
        focused ??
        rows.find((row) => isSelected(row)) ??
        rows.find((row) => row === lastFocused) ??
        rows[0];
      for (const row of rows) {
        const tabIndex = row === tabStop ? "0" : "-1";
        if (row.getAttribute("tabindex") !== tabIndex) {
          row.setAttribute("tabindex", tabIndex);
        }
      }
    };

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const rows = getRows(outline);
      const row = rows.find((candidate) => candidate === event.target);
      if (!row) return;
      const index = rows.indexOf(row);
      const expanded = row.getAttribute("aria-expanded");
      const focus = (target: HTMLElement | undefined): void => {
        if (!target) return;
        target.focus();
        reveal(rows, target);
      };
      switch (event.key) {
        case "ArrowDown":
          focus(rows[index + 1]);
          break;
        case "ArrowUp":
          focus(rows[index - 1]);
          break;
        case "Home":
          focus(rows[0]);
          break;
        case "End":
          focus(rows.at(-1));
          break;
        case "ArrowRight": {
          const next = rows[index + 1];
          if (expanded === "false") row.click();
          else if (next && getLevel(next) > getLevel(row)) focus(next);
          break;
        }
        case "ArrowLeft":
          if (expanded === "true") row.click();
          else focus(getParentRow(rows, row));
          break;
        // react-native-web presses a tree item on Enter only.
        case " ":
          row.click();
          break;
        default:
          return;
      }
      event.preventDefault();
    };

    applyTabStop();
    const observer = new MutationObserver(applyTabStop);
    observer.observe(outline, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["aria-selected"],
    });
    outline.addEventListener("keydown", onKeyDown);
    outline.addEventListener("focusin", applyTabStop);
    outline.addEventListener("focusout", applyTabStop);
    return () => {
      observer.disconnect();
      outline.removeEventListener("keydown", onKeyDown);
      outline.removeEventListener("focusin", applyTabStop);
      outline.removeEventListener("focusout", applyTabStop);
    };
  }, [outlineNode]);

  useEffect(() => {
    if (!outlineNode || selectedPath === null) return;
    const rows = getRows(outlineNode as unknown as HTMLElement);
    const row = rows.find((candidate) => isSelected(candidate));
    if (row) reveal(rows, row);
  }, [outlineNode, selectedPath]);

  return setOutlineNode;
}
