import type { ComponentRef, RefCallback } from "react";
import type { View as RNView, ViewProps } from "react-native";
import type { ListboxOptionProps } from "./ListboxOption";
import type { SelectOption } from "./Select.shared";

export interface UseListboxCursorParams {
  /** The options across all sections, in order. */
  options: readonly SelectOption[];
  selectedValues: readonly string[];
  multiple: boolean;
  disabled: boolean;
  /** Selects the value, or toggles it when several can be selected. */
  onPick: (value: string) => void;
  onToggleAll: () => void;
}

export interface ListboxCursor {
  listRef?: RefCallback<ComponentRef<typeof RNView>>;
  listProps?: Pick<ViewProps, "tabIndex"> & {
    "aria-activedescendant": string | undefined;
  };
  scrollerProps?: Pick<ViewProps, "tabIndex">;
  getOptionProps?: (
    index: number,
  ) => Pick<ListboxOptionProps, "highlighted" | "id" | "tabIndex">;
}

/**
 * Web-only: native has no keyboard to move a cursor with, and its screen
 * readers move between the options themselves.
 */
export function useListboxCursor(
  _params: UseListboxCursorParams,
): ListboxCursor {
  return {};
}
