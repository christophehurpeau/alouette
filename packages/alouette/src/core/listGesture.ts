type GestureListener = () => void;

// Module-level: a gesture can come from anywhere on the page, outside every
// list hold scope, and alouette's provider need not be mounted above it.
const gestureListeners = new Set<GestureListener>();

export function onListGesture(listener: GestureListener): () => void {
  gestureListeners.add(listener);
  return () => {
    gestureListeners.delete(listener);
  };
}

/**
 * Reports a user gesture (a press, a value set by the user): every mounted
 * `ListHoldScope` applies its pending changes and shows the next ones live for
 * `listHoldTimingsMs.afterGesture`.
 */
export function reportListGesture(): void {
  for (const listener of gestureListeners) listener();
}
