import type { ReactNode } from "react";
import type { MessageVariant } from "../feedback/Message";
import { CollapsibleErrorMessage } from "./CollapsibleErrorMessage";
import type { ActionHandle } from "./useAction";

export interface ActionErrorMessageProps {
  /** From `useAction`: its `error` is shown until the next press. */
  action: ActionHandle<never>;
  /** Words the rejection of the `action`. */
  errorToMessage: (error: unknown) => string;
  /**
   * Elevation of the failure message. Defaults to the raised "surface"; pass
   * "flat" when it already sits inside a raised surface.
   */
  variant?: MessageVariant;
}

/**
 * The last rejection of an `action`, announced as an alert: collapsed while
 * there is none, so it takes no room in the layout until then.
 */
export function ActionErrorMessage({
  action,
  errorToMessage,
  variant,
}: ActionErrorMessageProps): ReactNode {
  return (
    <CollapsibleErrorMessage
      error={action.error}
      errorToMessage={errorToMessage}
      variant={variant}
    />
  );
}
