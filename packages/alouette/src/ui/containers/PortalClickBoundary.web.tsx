import type { MouseEvent, ReactNode } from "react";
import type { PortalClickBoundaryProps } from "./PortalClickBoundary";

const stopClick = (event: MouseEvent): void => {
  event.stopPropagation();
};

/**
 * React bubbles an event through the component tree, not the DOM: a click on
 * inert content of a portal (a dialog opened from a row's `actions`) reaches
 * the row, and react-native-web presses it from `onClick`. Only `click` is
 * stopped: it is the one event react-native-web presses from, and stopping
 * `keydown` would keep Escape from the document listener of a popover nested
 * in a dialog. A press inside still fires, its own pressable taking the click
 * first.
 */
export function PortalClickBoundary({
  children,
}: PortalClickBoundaryProps): ReactNode {
  return (
    <div
      role="presentation"
      style={{ display: "contents" }}
      onClick={stopClick}
    >
      {children}
    </div>
  );
}
