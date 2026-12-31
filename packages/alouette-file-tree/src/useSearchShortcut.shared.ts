import type { ComponentRef, RefObject } from "react";
import type { TextInput } from "react-native";

export interface SearchShortcutParams {
  enabled: boolean;
  /** The field to focus. */
  inputRef: RefObject<ComponentRef<typeof TextInput> | null>;
}
