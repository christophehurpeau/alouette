import type { ReactNode } from "react";
import { Pressable } from "react-native";

export interface InputTagsFrameProps {
  className: string;
  disabled: boolean;
  /** A press on the field, outside its input and its remove buttons. */
  onFramePress: () => void;
  children: ReactNode;
}

/** Not an accessibility element: the input and the buttons in it are. */
export function InputTagsFrame({
  className,
  disabled,
  onFramePress,
  children,
}: InputTagsFrameProps): ReactNode {
  return (
    <Pressable
      accessible={false}
      disabled={disabled}
      className={className}
      onPress={onFramePress}
    >
      {children}
    </Pressable>
  );
}
