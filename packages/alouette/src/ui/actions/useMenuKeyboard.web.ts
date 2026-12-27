import { useEffect, useEffectEvent } from "react";
import type { UseMenuKeyboardParams } from "./useMenuKeyboard";

const enabledItemSelector = [
  '[role="menuitem"]:not([aria-disabled="true"])',
  '[role="menuitemradio"]:not([aria-disabled="true"])',
].join(", ");

const tabStopSelector = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

// The panel holds the header above the menu and nothing else, so a tab stop
// in the panel but outside the menu is a header control.
function hasHeaderTabStop(menu: HTMLElement, panel: unknown): boolean {
  if (!(panel instanceof HTMLElement)) return false;
  return [...panel.querySelectorAll<HTMLElement>(tabStopSelector)].some(
    (element) => !menu.contains(element),
  );
}

/**
 * Roving focus over the open menu's items: the checked one (else the first) takes focus when the
 * menu opens, the arrow keys and Home/End move between them, the pointer moves
 * it as it goes over a row, and the trigger takes focus back on close. Tab and
 * Shift+Tab close the menu and move on from the trigger, as from a menu
 * button. Escape and outside presses are `Popover`'s.
 *
 * The listener goes on the menu element itself rather than through props: a
 * react-native-web `View` forwards no `onKeyDown`, and the node is already there
 * to anchor the roving focus.
 */
export function useMenuKeyboard({
  menuNode,
  panelRef,
  triggerRef,
  close,
}: UseMenuKeyboardParams): void {
  // Not a dependency: re-running the effect would move the focus back to the
  // first item whenever the caller re-renders with a new `onOpenChange`.
  const closeMenu = useEffectEvent(close);
  useEffect(() => {
    const menu = menuNode as HTMLElement | null;
    if (!menu) return undefined;
    // The trigger outlives the panel, so the element to hand the focus back to
    // is the one that was there when the menu opened.
    const trigger = triggerRef.current as HTMLElement | null;

    const readItems = (): HTMLElement[] => [
      ...menu.querySelectorAll<HTMLElement>(enabledItemSelector),
    ];
    // The items scroll inside a panel capped to the viewport: the browser's own
    // scroll on focus may centre the item or move the page, so the item is
    // only brought into the panel's view, by the least scroll.
    const focusItem = (index: number): void => {
      const items = readItems();
      if (items.length === 0) return;
      const item = items[(index + items.length) % items.length];
      item?.focus({ preventScroll: true });
      item?.scrollIntoView({ block: "nearest" });
    };

    // A set of choices opens on the current one.
    const checkedIndex = readItems().findIndex(
      (item) => item.getAttribute("aria-checked") === "true",
    );
    focusItem(checkedIndex === -1 ? 0 : checkedIndex);

    const onKeyDown = (event: KeyboardEvent): void => {
      const items = readItems();
      const current = items.indexOf(document.activeElement as HTMLElement);
      switch (event.key) {
        case "ArrowDown":
          event.preventDefault();
          focusItem(current + 1);
          break;
        case "ArrowUp":
          event.preventDefault();
          focusItem(current - 1);
          break;
        case "Home":
          event.preventDefault();
          focusItem(0);
          break;
        case "End":
          event.preventDefault();
          focusItem(items.length - 1);
          break;
        // The items are not the page's tab stops: the default Tab goes on from
        // the trigger, to the control after it (or before it, with Shift).
        // A header control (the account menu's color mode picker) comes
        // first, so Shift+Tab reaches it before leaving the panel.
        case "Tab":
          if (event.shiftKey && hasHeaderTabStop(menu, panelRef.current)) {
            break;
          }
          trigger?.focus();
          closeMenu();
          break;
        default:
          break;
      }
    };

    // The pointer moves the roving focus too: the focused row is painted, so a
    // hovered item would otherwise light up next to the one holding the focus.
    const onMouseOver = (event: MouseEvent): void => {
      const item = (event.target as HTMLElement | null)?.closest<HTMLElement>(
        enabledItemSelector,
      );
      // Already under the pointer: scrolling it would move the row away.
      if (item && item !== document.activeElement) {
        item.focus({ preventScroll: true });
      }
    };

    menu.addEventListener("keydown", onKeyDown);
    menu.addEventListener("mouseover", onMouseOver);
    return () => {
      menu.removeEventListener("keydown", onKeyDown);
      menu.removeEventListener("mouseover", onMouseOver);
      // Only when the menu still holds the focus (or already lost it to the
      // body as its panel went away): a press that lands on another control
      // closes the menu too, and that control keeps what it was given.
      const active = document.activeElement;
      if (
        active === null ||
        active === document.body ||
        menu.contains(active)
      ) {
        trigger?.focus();
      }
    };
  }, [menuNode, panelRef, triggerRef]);
}
