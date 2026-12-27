import type { ComponentRef } from "react";
import type { View as RNView } from "react-native";

/** Web only: a native view cannot be copied, so the row leaves at once. */
export function foldAwayRow(_row: ComponentRef<typeof RNView>): void {}
