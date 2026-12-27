import type { ReorderableListLabels } from "./reorderableList.shared";

/** In English. */
export const defaultReorderableListLabels: ReorderableListLabels = {
  moveUp: ({ label, position, count }) =>
    `Move ${label} up, ${position} of ${count}`,
  moveDown: ({ label, position, count }) =>
    `Move ${label} down, ${position} of ${count}`,
  remove: ({ label }) => `Remove ${label}`,
  drag: ({ label, position, count }) =>
    `Reorder ${label}, ${position} of ${count}`,
  dragInstructions:
    "Press Space to pick up, the arrow keys to move, Space to drop, Escape to cancel.",
  pickedUp: ({ label, position, count }) =>
    `${label} picked up, ${position} of ${count}`,
  moved: ({ label, position, count }) => `${label}, ${position} of ${count}`,
  dropped: ({ label, position, count }) =>
    `${label} dropped, ${position} of ${count}`,
  cancelled: ({ label, position, count }) =>
    `Move cancelled, ${label} is back at ${position} of ${count}`,
};
