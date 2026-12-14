import type { ComponentRef, RefObject } from "react";
import type { PressableProps, View as RNView } from "react-native";
import { type ComboboxInputProps, noScrollIntoView } from "./ComboboxListbox";
import type { InputTextProps } from "./InputText";

export interface FilterInputProps extends Omit<
  ComboboxInputProps,
  "onClick" | "onKeyDown"
> {
  onKeyPress?: InputTextProps["onKeyPress"];
}

export interface UseFilterInputPropsParams {
  inputProps: ComboboxInputProps;
  triggerRef: RefObject<ComponentRef<typeof RNView> | null>;
  /** Tab moves on to the filter's action rather than dismissing the panel. */
  tabsToAction: boolean;
  onDismiss: () => void;
}

export interface FilterableSelectKeyboard {
  /** Spread onto `useCombobox`'s options. */
  comboboxOptions: { scrollIntoView?: () => void };
  /** Spread onto the trigger: the keys that open the panel. */
  triggerProps: Pick<PressableProps, "onKeyDown">;
}

/**
 * Native has no keyboard to drive the list with, and no DOM node to scroll a
 * row into view. The input's `onClick` is downshift's toggle, which would
 * close the panel the input lives in.
 */
export function useFilterInputProps({
  inputProps,
}: UseFilterInputPropsParams): FilterInputProps {
  const { onKeyDown: _onKeyDown, onClick: _onClick, ...rest } = inputProps;
  return rest;
}

/** Spread onto the filter's action button. */
export function filterActionKeyProps(
  _onDismiss: () => void,
): Pick<PressableProps, "onKeyDown"> {
  return {};
}

export function useFilterableSelectKeyboard(
  _openPanel: () => void,
): FilterableSelectKeyboard {
  return {
    comboboxOptions: { scrollIntoView: noScrollIntoView },
    triggerProps: {},
  };
}
