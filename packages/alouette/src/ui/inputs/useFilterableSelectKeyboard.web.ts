import { useEffect } from "react";
import type { PressableProps } from "react-native";
import type {
  FilterInputProps,
  FilterableSelectKeyboard,
  UseFilterInputPropsParams,
} from "./useFilterableSelectKeyboard";

const openingKeys = new Set(["ArrowDown", "ArrowUp"]);

function isShiftKey(nativeEvent: object): boolean {
  return (nativeEvent as KeyboardEvent).shiftKey;
}

/**
 * The filter owns the keyboard while the panel is open: downshift's arrows,
 * Home/End and Enter, plus Tab, which dismisses the panel rather than leaving
 * the focus in a page the panel still covers. The trigger takes the focus back
 * when the panel goes away, unless the focus has already moved to another
 * control.
 */
export function useFilterInputProps({
  inputProps,
  triggerRef,
  tabsToAction,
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
        // The browser moves the focus to the action, next in the panel.
        if (tabsToAction && !isShiftKey(event.nativeEvent)) return;
        event.preventDefault();
        onDismiss();
        return;
      }
      onKeyDown?.(event);
    },
  };
}

/**
 * Tab past the action, the last control of the panel, dismisses it as Tab
 * from the filter does; Shift+Tab goes back to the filter.
 */
export function filterActionKeyProps(
  onDismiss: () => void,
): Pick<PressableProps, "onKeyDown"> {
  return {
    onKeyDown: (event) => {
      if (event.nativeEvent.key !== "Tab" || isShiftKey(event.nativeEvent)) {
        return;
      }
      event.preventDefault();
      onDismiss();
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
      onKeyDown: (event) => {
        if (!openingKeys.has(event.nativeEvent.key)) return;
        // The arrows scroll the page otherwise.
        event.preventDefault();
        openPanel();
      },
    },
  };
}
