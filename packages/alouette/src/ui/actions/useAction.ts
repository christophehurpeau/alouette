import type { GestureResponderEvent } from "react-native";
import type { ButtonState } from "./ButtonStateOverlay";
import { usePressAsync } from "./usePressAsync";

/**
 * A running promise and what a pressable shows of it, handed whole to the
 * pressable's `action` prop.
 */
export interface ActionHandle<T = GestureResponderEvent> {
  /**
   * Runs the action with the press argument, ignored while it is pending.
   * `onSucceeded` runs once it has resolved (a menu item closes the menu).
   */
  press: (arg: T, onSucceeded?: () => void) => void;
  state: ButtonState | undefined;
  /** The last rejection, kept after `state` has cleared. */
  error: Error | null;
  expectedDurationMs: number;
}

export interface UseActionOptions {
  /**
   * The order of magnitude, in ms, `onPress`'s promise is expected to take
   * (`100`, `1_000`, `10_000`, `60_000`…), which paces the spinner's fill.
   * Read it from what the backend does for that call on a fast network, not
   * from the action's name (unless a live measurement adapts it); in doubt,
   * the lowest.
   */
  expectedDurationMs: number;
}

/**
 * Runs `onPress` on each press and derives the pressable's state from the
 * promise it returns. Pass the result to a pressable's `action` prop, and to
 * an `ActionErrorMessage` placed where the failure should read.
 */
export function useAction<T = GestureResponderEvent>(
  onPress: (arg: T) => unknown,
  { expectedDurationMs }: UseActionOptions,
): ActionHandle<T> {
  const { buttonState, error, handlePress } = usePressAsync(onPress);
  return { press: handlePress, state: buttonState, error, expectedDurationMs };
}

interface ActionTargetProps<T> {
  action?: ActionHandle<T>;
  onPress?: (arg: T) => unknown;
  state?: ButtonState;
  expectedDurationMs?: number;
}

interface ResolvedActionProps<T> {
  onPress: ((arg: T) => unknown) | undefined;
  state: ButtonState | undefined;
  expectedDurationMs: number | undefined;
}

/** A pressable's `action`, or its own `onPress`, `state` and `expectedDurationMs`. */
export function resolveActionProps<T>({
  action,
  onPress,
  state,
  expectedDurationMs,
}: ActionTargetProps<T>): ResolvedActionProps<T> {
  if (action === undefined) return { onPress, state, expectedDurationMs };
  if (
    process.env.NODE_ENV !== "production" &&
    (onPress !== undefined ||
      state !== undefined ||
      expectedDurationMs !== undefined)
  ) {
    // oxlint-disable-next-line no-console
    console.error(
      "[Alouette] `action` replaces `onPress`, `state` and `expectedDurationMs`: pass either `action` or those.",
    );
  }
  return {
    onPress: action.press,
    state: action.state,
    expectedDurationMs: action.expectedDurationMs,
  };
}
