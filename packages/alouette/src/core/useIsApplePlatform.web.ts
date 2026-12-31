import { useSyncExternalStore } from "react";
import { isApplePlatformName } from "./isApplePlatformName";

function subscribeNever(): () => void {
  return () => {};
}

function getSnapshot(): boolean {
  // Deprecated, but its replacement (`userAgentData`) is Chromium only.
  return isApplePlatformName(window.navigator.platform);
}

function getServerSnapshot(): boolean {
  return false;
}

/**
 * Whether the device's keyboards carry the Apple modifiers (Command, Option).
 * Hydration-safe: the server render and the hydration pass both read `false`,
 * and React re-renders with the client's platform right after.
 */
export function useIsApplePlatform(): boolean {
  return useSyncExternalStore(subscribeNever, getSnapshot, getServerSnapshot);
}
