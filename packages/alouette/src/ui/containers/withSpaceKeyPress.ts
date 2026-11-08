import type { PressableProps } from "react-native";

/** Web only: native has no keyboard activation to complete. */
export function withSpaceKeyPress<P extends PressableProps>(props: P): P {
  return props;
}
