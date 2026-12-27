import type { ComponentRef, RefObject } from "react";
import type { View as RNView } from "react-native";

type ButtonRef = RefObject<ComponentRef<typeof RNView> | null>;

export interface UseLightboxKeyboardParams {
  enabled: boolean;
  /** `undefined` at the first image. */
  previousIndex: number | undefined;
  /** `undefined` at the last image. */
  nextIndex: number | undefined;
  goTo: (index: number) => void;
}

/** Web only: native has no keyboard. */
export function useLightboxKeyboard(_params: UseLightboxKeyboardParams): void {
  // Intentionally empty.
}

export interface UseStepButtonsFocusParams {
  hasPrevious: boolean;
  hasNext: boolean;
  previousRef: ButtonRef;
  nextRef: ButtonRef;
}

/** Web only: native has no keyboard focus to lose. */
export function useStepButtonsFocus(_params: UseStepButtonsFocusParams): void {
  // Intentionally empty.
}
