import type { MouseEvent, ReactNode } from "react";
import { View } from "../primitives/View";
import type { InputTagsFrameProps } from "./InputTagsFrame";

export type { InputTagsFrameProps } from "./InputTagsFrame";

/**
 * Not a Pressable, which takes the focus on mouse down: the input would lose
 * it, and commit its draft, before the press gives it back.
 */
export function InputTagsFrame({
  className,
  disabled,
  onFramePress,
  children,
}: InputTagsFrameProps): ReactNode {
  // Untyped by react-native; react-native-web forwards it.
  const mouseProps = {
    onMouseDown: (event: MouseEvent<HTMLElement>): void => {
      if (disabled || event.button !== 0) return;
      if ((event.target as Element).closest('input, [role="button"]')) return;
      event.preventDefault();
      onFramePress();
    },
  };
  return (
    <View {...mouseProps} className={className}>
      {children}
    </View>
  );
}
