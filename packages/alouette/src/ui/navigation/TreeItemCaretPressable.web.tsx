import type { ReactNode } from "react";
import { View } from "../primitives/View";
import type { TreeItemCaretPressableProps } from "./TreeItemCaretPressable";

export type { TreeItemCaretPressableProps } from "./TreeItemCaretPressable";

/**
 * Not a `Pressable`, which react-native-web makes focusable: a click has to
 * leave the focus on the row, the tree's keyboard stop. The row presses from
 * `click`, so stopping it is enough to keep the caret from selecting.
 */
export function TreeItemCaretPressable({
  onPress,
  className,
  children,
}: TreeItemCaretPressableProps): ReactNode {
  return (
    <View
      aria-hidden
      className={className}
      onClick={(event) => {
        event.stopPropagation();
        onPress();
      }}
    >
      {children}
    </View>
  );
}
