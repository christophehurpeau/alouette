import type { ReactNode } from "react";
import { Pressable } from "react-native";

export interface TreeItemCaretPressableProps {
  onPress: () => void;
  className: string;
  children: ReactNode;
}

/**
 * The part of a row that expands it, where the row itself does something else.
 * Hidden from assistive tech, which reads one element per item: the row carries
 * the state and an expand action.
 */
export function TreeItemCaretPressable({
  onPress,
  className,
  children,
}: TreeItemCaretPressableProps): ReactNode {
  return (
    <Pressable
      aria-hidden
      accessible={false}
      className={className}
      onPress={onPress}
    >
      {children}
    </Pressable>
  );
}
