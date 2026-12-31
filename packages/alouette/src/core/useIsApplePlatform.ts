import { Platform } from "react-native";

/** Whether the device's keyboards carry the Apple modifiers (Command, Option). */
export function useIsApplePlatform(): boolean {
  return Platform.OS === "ios" || Platform.OS === "macos";
}
