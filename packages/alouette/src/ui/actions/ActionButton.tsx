import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { MessageVariant } from "../feedback/Message";
import { View } from "../primitives/View";
import { Button, type ButtonProps } from "./Button";
import { CollapsibleErrorMessage } from "./CollapsibleErrorMessage";
import { usePressAsync } from "./usePressAsync";

export interface ActionButtonProps extends Omit<
  ButtonProps,
  "expectedDurationMs" | "onPress" | "state"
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
  errorToMessage,
  errorMessageVariant,
  ...buttonProps
}: ActionButtonProps): ReactNode {
  const { buttonState, error, handlePress } = usePressAsync(onPress);

  return (
    <View className="shrink">
      <Button {...buttonProps} state={buttonState} onPress={handlePress} />
      <CollapsibleErrorMessage
        error={error}
        errorToMessage={errorToMessage}
        variant={errorMessageVariant}
      />
    </View>
  );
}
