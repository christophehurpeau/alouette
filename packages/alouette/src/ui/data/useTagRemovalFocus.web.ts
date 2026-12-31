import { type ComponentRef, useEffect, useState } from "react";
import type { View as RNView } from "react-native";
import type { TagRemovalFocusRef } from "./useTagRemovalFocus";

function readRemoveButtons(list: HTMLElement): HTMLElement[] {
  return [
    ...list.querySelectorAll<HTMLElement>(
      '[role="button"]:not([aria-disabled="true"])',
    ),
  ];
}

/**
 * When the tag holding the focus is removed, moves the focus to the remove
 * button taking its place, else to the one before it. Read off the DOM rather
 * than done in the press: the app may remove the tag later (a request), or not
 * at all.
 */
export function useTagRemovalFocus(): TagRemovalFocusRef {
  const [listNode, setListNode] = useState<ComponentRef<typeof RNView> | null>(
    null,
  );

  useEffect(() => {
    const list = listNode as HTMLElement | null;
    if (!list) return undefined;
    let focused: HTMLElement | null = null;
    let focusedIndex = -1;

    const onFocusIn = (event: FocusEvent): void => {
      focused = event.target as HTMLElement;
      focusedIndex = readRemoveButtons(list).indexOf(focused);
    };
    // A browser may also blur an element it removes: only the focus leaving a
    // tag still there means the user moved on, which is known once the removal
    // is over.
    const onFocusOut = (event: FocusEvent): void => {
      const left = event.target as HTMLElement;
      queueMicrotask(() => {
        if (
          focused === left &&
          left.isConnected &&
          document.activeElement !== left
        ) {
          focused = null;
        }
      });
    };
    const observer = new MutationObserver(() => {
      if (!focused) return;
      const buttons = readRemoveButtons(list);
      if (focused.isConnected) {
        // A tag added or removed before it shifts its place.
        focusedIndex = buttons.indexOf(focused);
        return;
      }
      focused = null;
      // The app may have moved the focus itself.
      if (document.activeElement !== document.body) return;
      (buttons[focusedIndex] ?? buttons.at(-1))?.focus();
    });

    observer.observe(list, { subtree: true, childList: true });
    list.addEventListener("focusin", onFocusIn);
    list.addEventListener("focusout", onFocusOut);
    return () => {
      observer.disconnect();
      list.removeEventListener("focusin", onFocusIn);
      list.removeEventListener("focusout", onFocusOut);
    };
  }, [listNode]);

  return setListNode;
}
