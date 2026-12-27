import type { ReactNode } from "react";

/** Where a row stands, for the texts about it. */
export interface ReorderableItemPosition {
  label: string;
  /** From 1. */
  position: number;
  count: number;
}

type ItemText = (item: ReorderableItemPosition) => string;

export interface ReorderableListLabels {
  moveUp: ItemText;
  moveDown: ItemText;
  remove: ItemText;
  /** The drag handle, on web. */
  drag: ItemText;
  /** Describes the drag handle: how to move a row with the keyboard. */
  dragInstructions: string;
  /** Announced to a screen reader while a row is dragged, on web. */
  pickedUp: ItemText;
  moved: ItemText;
  dropped: ItemText;
  cancelled: ItemText;
}

export interface ReorderableRow {
  key: string;
  label: string;
}

export interface ReorderableDragScopeProps {
  rows: readonly ReorderableRow[];
  labels: ReorderableListLabels;
  /** Of the text describing the drag handles. */
  instructionsId: string;
  onMove: (from: number, to: number) => void;
  children: ReactNode;
}

export interface ReorderableRowFrameProps {
  itemKey: string;
  index: number;
  label: string;
  /** Of the drag handle. */
  dragLabel: string;
  instructionsId: string;
  /** Alone in its list, a row has nowhere to go. */
  canMove: boolean;
  withSeparators: boolean;
  /** Under the row, on the whole width. */
  below: ReactNode;
  children: ReactNode;
}
