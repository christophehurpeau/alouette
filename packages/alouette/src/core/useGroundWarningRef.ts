import type { ComponentRef, Ref } from "react";
import type { View as RNView } from "react-native";

/** The part of a component whose ground is compared with the one behind it. */
export type GroundWarningKind =
  | "loweredPanel"
  | "segmentedTrack"
  | "selectedRow"
  | "tonalPressable";

/** Web-only: native exposes no computed style to compare grounds with. */
export function useGroundWarningRef(
  ref: Ref<ComponentRef<typeof RNView>> | undefined,
  _kind: GroundWarningKind | undefined,
  _atRest?: boolean,
): Ref<ComponentRef<typeof RNView>> | undefined {
  return ref;
}
