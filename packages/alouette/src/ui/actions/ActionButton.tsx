import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { MessageVariant } from "../feedback/Message";
import { Action } from "./Action";
import { Button, type ButtonProps } from "./Button";

export interface ActionButtonProps extends Omit<
  ButtonProps,
  "action" | "expectedDurationMs" | "onPress" | "state"
> {
  onPress: (event: GestureResponderEvent) => unknown;
  /**
   * The order of magnitude, in ms, `onPress`'s promise is expected to take
   * (`100`, `1_000`, `10_000`, `60_000`…), which paces the spinner's fill.
   * Read it from what the backend does for that call on a fast network, not
   * from the action's name (unless a live measurement adapts it); in doubt,
   * the lowest.
   */
  expectedDurationMs: number;
  errorToMessage: (error: unknown) => string;
  /**
   * Elevation of the failure message. Defaults to the raised "surface"; pass
   * "flat" when the button already sits inside a raised surface.
   */
  errorMessageVariant?: MessageVariant;
}

export function ActionButton({
  onPress,
  expectedDurationMs,
  errorToMessage,
  errorMessageVariant,
  ...buttonProps
}: ActionButtonProps): ReactNode {
  return (
    <Action
      expectedDurationMs={expectedDurationMs}
      errorToMessage={errorToMessage}
      errorMessageVariant={errorMessageVariant}
      render={(action) => <Button {...buttonProps} action={action} />}
      onPress={onPress}
    />
  );
}
