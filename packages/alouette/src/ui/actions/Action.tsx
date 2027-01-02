import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { MessageVariant } from "../feedback/Message";
import { View } from "../primitives/View";
import { ActionErrorMessage } from "./ActionErrorMessage";
import {
  type ActionHandle,
  type UseActionOptions,
  useAction,
} from "./useAction";
import type { UsePressAsyncOptions } from "./usePressAsync";

export interface ActionProps<T, TResult = unknown>
  extends UseActionOptions, UsePressAsyncOptions<TResult> {
  /**
   * Run on each press. The promise it returns drives the `action`'s state, and
   * the presses made while it is pending are ignored.
   */
  onPress: (arg: T) => TResult;
  /** Renders the pressable; pass it the `action` as its `action` prop. */
  render: (action: ActionHandle<T>) => ReactNode;
  /** Words a rejection of `onPress` for the message under the pressable. */
  errorToMessage: (error: unknown) => string;
  /**
   * Elevation of the failure message. Defaults to the raised "surface"; pass
   * "flat" when the pressable already sits inside a raised surface.
   */
  errorMessageVariant?: MessageVariant;
}

/**
 * Runs `onPress`'s promise for the pressable `render` returns and renders a
 * rejection under it: `useAction` and `ActionErrorMessage` at one call site,
 * for a row of a list where a hook cannot be called. Where the failure must
 * read elsewhere than under the pressable, use those two directly.
 */
export function Action<T = GestureResponderEvent, TResult = unknown>({
  onPress,
  expectedDurationMs,
  outcomeOf,
  render,
  errorToMessage,
  errorMessageVariant,
}: ActionProps<T, TResult>): ReactNode {
  const action = useAction(onPress, { expectedDurationMs, outcomeOf });

  return (
    <View className="shrink">
      {render(action)}
      <ActionErrorMessage
        action={action}
        errorToMessage={errorToMessage}
        variant={errorMessageVariant}
      />
    </View>
  );
}
