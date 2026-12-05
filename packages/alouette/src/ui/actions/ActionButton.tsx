import { type ReactNode, type Ref, useImperativeHandle } from "react";
import type { GestureResponderEvent } from "react-native";
import type { MessageVariant } from "../feedback/Message";
import { View } from "../primitives/View";
import { Button, type ButtonProps } from "./Button";
import { CollapsibleErrorMessage } from "./CollapsibleErrorMessage";
import { hasDisabledReason } from "./DisabledReasonTooltip";
import { usePressAsync } from "./usePressAsync";

interface ActionButtonBaseProps extends Omit<
  ButtonProps,
  "expectedDurationMs" | "onPress" | "state"
> {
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

export interface ActionButtonProps extends ActionButtonBaseProps {
  onPress: (event: GestureResponderEvent) => unknown;
  pressRef?: never;
}

/** What a `pressRef` receives. */
export interface ActionButtonHandle {
  /**
   * Runs the action as a press would, with the same spinner, failure message
   * and ignored re-presses. Does nothing while the button is disabled.
   */
  press: () => void;
}

export interface PressableActionButtonProps extends ActionButtonBaseProps {
  /** Takes no event: `press()` has none to give. */
  onPress: () => unknown;
  /**
   * Lets a keyboard shortcut (⌘↵ in a text field of the same form) run the
   * action through the button, so its state shows what the shortcut started.
   */
  pressRef: Ref<ActionButtonHandle>;
}

export function ActionButton(
  props: ActionButtonProps | PressableActionButtonProps,
): ReactNode {
  const {
    onPress: _onPress,
    pressRef,
    errorToMessage,
    errorMessageVariant,
    ...buttonProps
  } = props;
  const { buttonState, error, handlePress } = usePressAsync(
    (event: GestureResponderEvent | undefined): unknown => {
      if (props.pressRef !== undefined) return props.onPress();
      // Without a `pressRef` nothing calls `press()`, so the event is there.
      return event === undefined ? undefined : props.onPress(event);
    },
  );

  useImperativeHandle(pressRef, () => ({
    press: () => {
      if (
        buttonProps.disabled === true ||
        hasDisabledReason(buttonProps.disabledReason)
      ) {
        return;
      }
      handlePress(undefined);
    },
  }));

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
