import type { ReactNode } from "react";
import type { SplitPaneOrientation } from "./splitPaneSize";

export interface SplitPaneHandleProps {
  orientation: SplitPaneOrientation;
  "aria-label": string;
  /** The first pane's id. */
  controls: string;
  size: number;
  min: number;
  max: number;
  /** Where the pointer went down, along the resized axis, in pixels. */
  onDragStart: (position: number) => void;
  onDragMove: (position: number) => void;
  onDragEnd: () => void;
  /** A key pressed on the divider; `true` once handled. Web only. */
  onKey: (key: string) => boolean;
  /** A step from a screen reader, native's counterpart of the keys. */
  onStep: (direction: -1 | 1) => void;
  className?: string;
  children: ReactNode;
}
