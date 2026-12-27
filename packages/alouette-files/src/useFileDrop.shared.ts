import type { ComponentRef, RefObject } from "react";
import type { View } from "react-native";
import type { FileCandidate } from "./pickedFile";

export interface UseFileDropParams {
  /** Its content must be inert (`pointer-events: none`): the drag is tracked on it alone. */
  targetRef: RefObject<ComponentRef<typeof View> | null>;
  enabled: boolean;
  onDrop: (candidates: FileCandidate[]) => void;
}

export interface FileDrop {
  /** The platform has files to drop. */
  supported: boolean;
  /** Files are held over the target. */
  dragging: boolean;
}
