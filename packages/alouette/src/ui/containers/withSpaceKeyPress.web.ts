import type { KeyboardEvent } from "react";
import type { GestureResponderEvent, PressableProps } from "react-native";

// react-native-web presses on Space for `role="button"` only, while the ARIA
// patterns of these roles activate on Space too (and on Enter, which it
// handles). `link` is left out: a link activates on Enter only.
const spaceActivatedRoles = new Set<string>([
  "checkbox",
  "combobox",
  "option",
  "radio",
  "switch",
  "tab",
  "menuitem",
  "menuitemcheckbox",
  "menuitemradio",
  "treeitem",
]);

// The elements a Space keydown started on: the press lands on keyup, as on a
// native button, and only on the element the key went down on.
const pendingSpacePress = new WeakSet<EventTarget>();

interface KeyboardHandlers {
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
  onKeyUp?: (event: KeyboardEvent<HTMLElement>) => void;
}

function isOwnSpaceKey(event: KeyboardEvent<HTMLElement>): boolean {
  return (
    (event.key === " " || event.key === "Spacebar") &&
    event.target === event.currentTarget
  );
}

export function withSpaceKeyPress<P extends PressableProps>(props: P): P {
  const { role, onPress } = props;
  if (onPress == null || role == null || !spaceActivatedRoles.has(role)) {
    return props;
  }
  const { onKeyDown, onKeyUp } = props as P & KeyboardHandlers;
  const isDisabled = (): boolean =>
    props.disabled === true || props["aria-disabled"] === true;

  return {
    ...props,
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      onKeyDown?.(event);
      if (!isOwnSpaceKey(event)) return;
      // Space scrolls the page otherwise.
      event.preventDefault();
      if (!event.repeat && !isDisabled()) {
        pendingSpacePress.add(event.currentTarget);
      }
    },
    onKeyUp: (event: KeyboardEvent<HTMLElement>) => {
      onKeyUp?.(event);
      if (!isOwnSpaceKey(event)) return;
      if (!pendingSpacePress.delete(event.currentTarget)) return;
      if (isDisabled()) return;
      onPress(event as unknown as GestureResponderEvent);
    },
  };
}
