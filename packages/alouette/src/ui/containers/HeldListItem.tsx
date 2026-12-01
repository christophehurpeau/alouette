import { type ReactNode, useRef } from "react";
import type { LayoutChangeEvent } from "react-native";
import { View } from "../primitives/View";
import {
  type HeldListItemProps,
  useHeldListItemState,
} from "./HeldListItem.shared";
import { useListHoldStore } from "./ListHoldContext";

export type { HeldListItemProps } from "./HeldListItem.shared";

/**
 * Wraps one row of a `useHeldList` list: dims and disables a ghost, rings a
 * row that just arrived, fades out a row an apply removed, and reports every
 * move to the scope's settle guard.
 *
 * Native detects a move from the row's own `onLayout` (its position in its
 * parent), so a row carried by a parent that moved is not seen, and a move is
 * not animated: react-native-reanimated is an optional peer of alouette.
 */
export function HeldListItem({
  entry,
  children,
  className,
}: HeldListItemProps): ReactNode {
  const store = useListHoldStore();
  const { inert, highlighted, rootClassName, ringClassName } =
    useHeldListItemState({ entry, className });
  const positionRef = useRef<{ x: number; y: number } | undefined>(undefined);

  const onLayout = (event: LayoutChangeEvent): void => {
    const { x, y } = event.nativeEvent.layout;
    const previous = positionRef.current;
    positionRef.current = { x, y };
    if (previous !== undefined && (previous.x !== x || previous.y !== y)) {
      store?.reportMove();
    }
  };

  return (
    <View
      className={rootClassName}
      pointerEvents={inert ? "none" : "auto"}
      importantForAccessibility={inert ? "no-hide-descendants" : "auto"}
      accessibilityElementsHidden={inert}
      onLayout={onLayout}
    >
      {children}
      {highlighted ? <View className={ringClassName} /> : null}
    </View>
  );
}
