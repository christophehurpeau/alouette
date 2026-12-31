import { useState } from "react";
import { AccessibilityInfo, Platform } from "react-native";
import { writeToClipboard } from "../../core/writeToClipboard";
import type { ButtonState } from "./ButtonStateOverlay";
import { usePressAsync } from "./usePressAsync";

export type CopyValue = string | (() => Promise<string> | string);

export interface UseCopyToClipboardOptions {
  /** What is copied, read on each press when it is a function. */
  value: CopyValue;
  copiedLabel: string;
  failedLabel: string;
  onCopyError?: (error: unknown) => void;
}

export interface UseCopyToClipboardResult {
  copy: () => void;
  /** For the `state` of a button. */
  state: ButtonState | undefined;
  /** The outcome to render in a live region, empty while there is none. */
  announcement: string;
}

// iOS has no live region. On Android and web, the caller's announces.
function announceOnIos(announcement: string): void {
  if (Platform.OS === "ios") {
    AccessibilityInfo.announceForAccessibility(announcement);
  }
}

/**
 * Copies `value` and holds the outcome for as long as a button shows its own,
 * then clears it. A failure without `onCopyError` is left as an unhandled
 * rejection.
 */
export function useCopyToClipboard({
  value,
  copiedLabel,
  failedLabel,
  onCopyError,
}: UseCopyToClipboardOptions): UseCopyToClipboardResult {
  const [isValueAsync, setIsValueAsync] = useState(false);

  async function copyValue(): Promise<boolean> {
    try {
      const text = typeof value === "function" ? value() : value;
      setIsValueAsync(typeof text !== "string");
      await writeToClipboard(text);
      announceOnIos(copiedLabel);
      return true;
    } catch (error) {
      announceOnIos(failedLabel);
      if (onCopyError) onCopyError(error);
      // Unhandled on purpose, so it reaches the app's error reporting.
      // oxlint-disable-next-line typescript/no-floating-promises, typescript/prefer-promise-reject-errors
      else Promise.reject(error);
      return false;
    }
  }

  const { buttonState, handlePress } = usePressAsync(copyValue, {
    outcomeOf: (copied) => (copied ? "success" : "failed"),
  });

  let announcement = "";
  if (buttonState === "success") announcement = copiedLabel;
  if (buttonState === "failed") announcement = failedLabel;

  return {
    copy: () => {
      handlePress(undefined);
    },
    // Writing a text already at hand takes a few ms: a spinner would only
    // delay the outcome by the time it takes to close.
    state: buttonState === "loading" && !isValueAsync ? undefined : buttonState,
    announcement,
  };
}
