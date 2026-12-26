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

export interface ActionProps<T> extends UseActionOptions {
  onPress: (arg: T) => unknown;
  /** Renders the pressable; pass it the `action` as its `action` prop. */
  render: (action: ActionHandle<T>) => ReactNode;
  errorToMessage: (error: unknown) => string;
  /**
   * Elevation of the failure message. Defaults to the raised "surface"; pass
   * "flat" when the pressable already sits inside a raised surface.
   */
  errorMessageVariant?: MessageVariant;
}

/**
 * Runs `onPress`'s promise for the pressable `render` returns and renders a
 * rejection under it — `useAction` and `ActionErrorMessage` at one call site,
 * for a row of a list where a hook cannot be called. Where the failure must
 * read elsewhere than under the pressable, use those two directly.
 */
export function Action<T = GestureResponderEvent>({
  onPress,
  expectedDurationMs,
  render,
  errorToMessage,
  errorMessageVariant,
}: ActionProps<T>): ReactNode {
  const action = useAction(onPress, { expectedDurationMs });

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
