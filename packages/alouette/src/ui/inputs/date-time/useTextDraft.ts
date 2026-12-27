import { useState } from "react";
import type { PickerTextError } from "./pickerField.shared";

export interface UseTextDraftParams {
  value: string | null;
  setValue: (value: string | null) => void;
  format: (value: string) => string;
  /** `null` when the text is not a value. */
  parse: (text: string) => string | null;
  isAvailable: (value: string) => boolean;
  onTextErrorChange?: (error: PickerTextError | null) => void;
}

export interface TextDraft {
  text: string;
  error: PickerTextError | null;
  changeText: (text: string) => void;
  /** Reads the text as it stands, however it is written. */
  commitText: () => void;
  /** Sets the value from elsewhere than the text, which then follows it. */
  replaceValue: (value: string | null) => void;
}

interface Draft {
  text: string;
  /** The value the text stands for; another one drops the draft. */
  value: string | null;
  error: PickerTextError | null;
}

/**
 * The text of a field whose value is typed. While typing, the value follows as
 * soon as the text is written in full; the rest is read by `commitText`. A
 * text that is no value stays in the field, reported, over a `null` value.
 */
export function useTextDraft({
  value,
  setValue,
  format,
  parse,
  isAvailable,
  onTextErrorChange,
}: UseTextDraftParams): TextDraft {
  const [storedDraft, setStoredDraft] = useState<Draft | null>(null);
  const draft = storedDraft?.value === value ? storedDraft : null;
  const error = draft?.error ?? null;

  const applyDraft = (next: Draft | null, nextValue: string | null): void => {
    const nextError = next?.error ?? null;
    setStoredDraft(next);
    if (nextError !== error) onTextErrorChange?.(nextError);
    setValue(nextValue);
  };

  return {
    text: draft?.text ?? (value === null ? "" : format(value)),
    error,
    changeText: (text) => {
      if (text === "") {
        applyDraft(null, null);
        return;
      }
      const typed = parse(text);
      if (typed !== null && isAvailable(typed) && format(typed) === text) {
        applyDraft(null, typed);
        return;
      }
      setStoredDraft({ text, value, error });
    },
    commitText: () => {
      if (draft === null) return;
      if (draft.text.trim() === "") {
        applyDraft(null, null);
        return;
      }
      const typed = parse(draft.text);
      if (typed !== null && isAvailable(typed)) {
        applyDraft(null, typed);
        return;
      }
      applyDraft(
        {
          text: draft.text,
          value: null,
          error: typed === null ? "unreadable" : "unavailable",
        },
        null,
      );
    },
    replaceValue: (next) => {
      applyDraft(null, next);
    },
  };
}
