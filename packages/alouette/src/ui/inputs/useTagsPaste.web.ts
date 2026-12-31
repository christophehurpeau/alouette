import { useEffect, useEffectEvent } from "react";
import type { TagsInputElement } from "./useTagsPaste";

export type { TagsInputElement } from "./useTagsPaste";

/**
 * Calls `onPasteList` with the text of the input once a list is pasted in it.
 * A single-line input drops the line breaks of what is pasted, which would join
 * the values, and a list pasted over another one may hold as many commas, so
 * the change of the text does not tell it. react-native-web does not forward
 * `onPaste`.
 */
export function useTagsPaste(
  inputElement: TagsInputElement | null,
  onPasteList: (text: string) => void,
): void {
  const pasteList = useEffectEvent(onPasteList);
  useEffect(() => {
    const input = inputElement as unknown as HTMLInputElement | null;
    if (!input) return undefined;
    const onPaste = (event: ClipboardEvent): void => {
      const pasted = event.clipboardData?.getData("text/plain") ?? "";
      if (input.readOnly || !/[\n\r,]/.test(pasted)) return;
      event.preventDefault();
      // `null` on a type that has no selection (`email`).
      const start = input.selectionStart ?? input.value.length;
      const end = input.selectionEnd ?? input.value.length;
      pasteList(input.value.slice(0, start) + pasted + input.value.slice(end));
    };
    input.addEventListener("paste", onPaste);
    return () => {
      input.removeEventListener("paste", onPaste);
    };
  }, [inputElement]);
}
