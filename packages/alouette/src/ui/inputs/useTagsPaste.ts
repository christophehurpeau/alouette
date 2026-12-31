import type { ComponentRef } from "react";
import type { TextInput as RNTextInput } from "react-native";

export type TagsInputElement = ComponentRef<typeof RNTextInput>;

/**
 * Web only: native reports a paste as a change of the text, which adds the
 * list when it brings a separator.
 */
export function useTagsPaste(
  _input: TagsInputElement | null,
  _onPasteList: (text: string) => void,
): void {
  // Intentionally empty.
}
