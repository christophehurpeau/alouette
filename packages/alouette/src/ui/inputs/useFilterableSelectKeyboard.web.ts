import { type KeyboardEvent, useEffect } from "react";
import type {
  FilterInputProps,
  FilterableSelectKeyboard,
  UseFilterInputPropsParams,
} from "./useFilterableSelectKeyboard";

const openingKeys = new Set(["ArrowDown", "ArrowUp"]);

/**
 * The filter owns the keyboard while the panel is open: downshift's arrows,
 * Home/End and Enter, plus Tab, which dismisses the panel rather than leaving
 * the focus in a page the panel still covers. The trigger takes the focus back
 * when the panel goes away, unless a press elsewhere already gave it to
 * another control.
 */
export function useFilterInputProps({
  inputProps,
  triggerRef,
  onDismiss,
}: UseFilterInputPropsParams): FilterInputProps {
  useEffect(() => {
    // The trigger outlives the panel, so the element to hand the focus back
    // to is the one that was there when the panel opened.
    const trigger = triggerRef.current as HTMLElement | null;
    return () => {
      const active = document.activeElement;
      if (active === null || active === document.body) trigger?.focus();
    };
  }, [triggerRef]);

  // The input's `onClick` is downshift's toggle, which would close the panel
  // the input lives in.
  const { onKeyDown, onClick: _onClick, ...rest } = inputProps;
  return {
    ...rest,
    // react-native-web's TextInput replaces `onKeyDown` with its own handler
    // and never calls the one it was given — but that handler does call
    // `onKeyPress`, with the same React keyboard event.
    onKeyPress: (event) => {
      if (event.nativeEvent.key === "Tab") {
        event.preventDefault();
        onDismiss();
        return;
      }
      onKeyDown?.(event);
    },
  };
}

/**
 * The trigger is a select-only combobox: Enter and Space open it (Space
 * through `withSpaceKeyPress`), and so do the arrow keys.
 */
export function useFilterableSelectKeyboard(
  openPanel: () => void,
): FilterableSelectKeyboard {
  return {
    comboboxOptions: {},
    triggerProps: {
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        if (!openingKeys.has(event.key)) return;
        // The arrows scroll the page otherwise.
        event.preventDefault();
        openPanel();
      },
    },
  };
}
