import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { MessageVariant } from "../feedback/Message";
import { Action } from "./Action";
import { Button, type ButtonProps } from "./Button";
import type { UsePressAsyncOptions } from "./usePressAsync";

export interface ActionButtonProps<TResult = unknown>
  extends
    Omit<ButtonProps, "action" | "expectedDurationMs" | "onPress" | "state">,
    UsePressAsyncOptions<TResult> {
  /**
   * Run on each press. The promise it returns drives the spinner and the
   * outcome icon, and the presses made while it is pending are ignored.
   */
  onPress: (event: GestureResponderEvent) => TResult;
  /**
   * The order of magnitude, in ms, `onPress`'s promise is expected to take
   * (`100`, `1_000`, `10_000`, `60_000`…), which paces the spinner's fill.
   * Read it from what the backend does for that call on a fast network, not
   * from the action's name (unless a live measurement adapts it); in doubt,
   * the lowest.
   */
  expectedDurationMs: number;
  /** Words a rejection of `onPress` for the message under the button. */
  errorToMessage: (error: unknown) => string;
  /**
   * Elevation of the failure message. Defaults to the raised "surface"; pass
   * "flat" when the button already sits inside a raised surface.
   */
  errorMessageVariant?: MessageVariant;
}

export function ActionButton<TResult = unknown>({
  onPress,
  expectedDurationMs,
  outcomeOf,
  errorToMessage,
  errorMessageVariant,
  ...buttonProps
}: ActionButtonProps<TResult>): ReactNode {
  return (
    <Action
      expectedDurationMs={expectedDurationMs}
      outcomeOf={outcomeOf}
      errorToMessage={errorToMessage}
      errorMessageVariant={errorMessageVariant}
      render={(action) => <Button {...buttonProps} action={action} />}
      onPress={onPress}
    />
  );
}
