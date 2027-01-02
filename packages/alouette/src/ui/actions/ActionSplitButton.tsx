import type { ReactNode } from "react";
import type { MessageVariant } from "../feedback/Message";
import { Action } from "./Action";
import {
  SplitButton,
  type SplitButtonControlledProps,
  type SplitButtonUncontrolledProps,
} from "./SplitButton";

type ActionSplitButtonOwnedProps =
  | "action"
  | "expectedDurationMs"
  | "onPress"
  | "state";

interface ActionSplitButtonActionProps {
  /**
   * Runs the selected option. A returned promise drives the main button's
   * state, and the caret stays disabled while it is pending.
   */
  onPress: (value: string) => unknown;
  /**
   * The order of magnitude, in ms, `onPress`'s promise is expected to take
   * (`100`, `1_000`, `10_000`, `60_000`…), which paces the spinner's fill.
   * Read it from what the backend does for that call on a fast network, not
   * from the action's name (unless a live measurement adapts it); in doubt,
   * the lowest.
   */
  expectedDurationMs: number;
  /** Words a rejection of `onPress` for the message under the group. */
  errorToMessage: (error: unknown) => string;
  /**
   * Elevation of the failure message. Defaults to the raised "surface"; pass
   * "flat" when the button already sits inside a raised surface.
   */
  errorMessageVariant?: MessageVariant;
}

export interface ActionSplitButtonControlledProps
  extends
    Omit<SplitButtonControlledProps, ActionSplitButtonOwnedProps>,
    ActionSplitButtonActionProps {}

export interface ActionSplitButtonUncontrolledProps
  extends
    Omit<SplitButtonUncontrolledProps, ActionSplitButtonOwnedProps>,
    ActionSplitButtonActionProps {}

export type ActionSplitButtonProps =
  | ActionSplitButtonControlledProps
  | ActionSplitButtonUncontrolledProps;

/**
 * The `SplitButton` counterpart of `ActionButton`: the main button runs
 * the selected option's promise, shows its pending, success and failure
 * states, and a rejection is rendered under the group.
 */
export function ActionSplitButton({
  onPress,
  expectedDurationMs,
  errorToMessage,
  errorMessageVariant,
  ...splitButtonProps
}: ActionSplitButtonProps): ReactNode {
  return (
    <Action
      expectedDurationMs={expectedDurationMs}
      errorToMessage={errorToMessage}
      errorMessageVariant={errorMessageVariant}
      render={(action) => <SplitButton {...splitButtonProps} action={action} />}
      onPress={onPress}
    />
  );
}
