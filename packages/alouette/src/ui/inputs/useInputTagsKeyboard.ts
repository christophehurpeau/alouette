import type { ComponentRef, RefObject } from "react";
import type { TextInput as RNTextInput } from "react-native";
import type { ViewProps } from "../primitives/View";
import type { InputTextProps } from "./InputText";

export interface UseInputTagsKeyboardParams {
  inputRef: RefObject<ComponentRef<typeof RNTextInput> | null>;
  /** What the input holds. */
  draft: string;
  values: readonly string[];
  onRemove: (index: number) => void;
  /** Lines were pasted: the text of the input with them in it. */
  onPasteLines: (text: string) => void;
}

export interface InputTagsKeyboard {
  /** Spread onto the list of the tags. */
  listProps: Pick<ViewProps, "onKeyDown" | "ref">;
  inputProps: Pick<InputTextProps, "onKeyPress">;
  /** `onRemove`, the focus moving on once the tag is gone. */
  removeTag: (index: number) => void;
}

/**
 * Native has no focus to move between the tags: they are removed by their
 * button, and Backspace in an empty input does nothing. After a removal, the
 * screen reader moves to a neighbor on its own.
 */
export function useInputTagsKeyboard({
  onRemove,
}: UseInputTagsKeyboardParams): InputTagsKeyboard {
  return { listProps: {}, inputProps: {}, removeTag: onRemove };
}
