import { type ComponentRef, useEffect, useEffectEvent, useRef } from "react";
import type { View as RNView } from "react-native";
import type {
  InputTagsKeyboard,
  UseInputTagsKeyboardParams,
} from "./useInputTagsKeyboard";

const removalKeys = new Set(["Backspace", "Delete"]);

interface PendingRemoval {
  index: number;
  remaining: number;
}

function readRemoveButtons(list: unknown): HTMLElement[] {
  return list instanceof HTMLElement
    ? [...list.querySelectorAll<HTMLElement>('[role="button"]')]
    : [];
}

/**
 * Backspace in the empty input moves the focus to the last tag, where
 * Backspace or Delete removes it: two presses, and never the repeat of a held
 * key, so clearing the text does not go on into the tags.
 */
export function useInputTagsKeyboard({
  inputRef,
  draft,
  values,
  onRemove,
  onPasteLines,
}: UseInputTagsKeyboardParams): InputTagsKeyboard {
  const listRef = useRef<ComponentRef<typeof RNView>>(null);
  const pendingRemovalRef = useRef<PendingRemoval | null>(null);

  // Once the tag is gone, which a controlled field may do later or not at all:
  // the browser has then dropped the focus on the body, unless the user has
  // moved it elsewhere meanwhile.
  useEffect(() => {
    const removal = pendingRemovalRef.current;
    if (removal === null) return;
    pendingRemovalRef.current = null;
    if (values.length !== removal.remaining) return;
    if (document.activeElement !== document.body) return;
    const next = readRemoveButtons(listRef.current)[removal.index];
    (next ?? inputRef.current)?.focus();
  }, [values, inputRef]);

  const pasteLines = useEffectEvent(onPasteLines);
  useEffect(() => {
    const input = inputRef.current as unknown as HTMLInputElement | null;
    if (!input) return undefined;
    // A single-line input drops the line breaks of what is pasted, which would
    // join the values. react-native-web does not forward `onPaste`.
    const onPaste = (event: ClipboardEvent): void => {
      const pasted = event.clipboardData?.getData("text/plain") ?? "";
      if (input.readOnly || !/[\n\r]/.test(pasted)) return;
      event.preventDefault();
      // `null` on a type that has no selection (`email`).
      const start = input.selectionStart ?? input.value.length;
      const end = input.selectionEnd ?? input.value.length;
      pasteLines(input.value.slice(0, start) + pasted + input.value.slice(end));
    };
    input.addEventListener("paste", onPaste);
    return () => {
      input.removeEventListener("paste", onPaste);
    };
  }, [inputRef]);

  const removeTag = (index: number): void => {
    pendingRemovalRef.current = { index, remaining: values.length - 1 };
    onRemove(index);
  };

  return {
    removeTag,
    listProps: {
      ref: listRef,
      onKeyDown: (event) => {
        const { key, repeat } = event.nativeEvent as unknown as KeyboardEvent;
        if (repeat || !removalKeys.has(key)) return;
        const index = readRemoveButtons(listRef.current).indexOf(
          event.target as unknown as HTMLElement,
        );
        if (index === -1) return;
        event.preventDefault();
        removeTag(index);
      },
    },
    inputProps: {
      onKeyPress: (event) => {
        const { key, repeat } = event.nativeEvent as unknown as KeyboardEvent;
        if (key !== "Backspace" || repeat || draft !== "") return;
        const lastButton = readRemoveButtons(listRef.current).at(-1);
        if (!lastButton) return;
        event.preventDefault();
        lastButton.focus();
      },
    },
  };
}
