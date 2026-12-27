import {
  type ComponentRef,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import type { View as RNView } from "react-native";
import type { GridFocus, GridKey, UseGridFocusParams } from "./useGridFocus";

const gridKeys = new Set<string>([
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "End",
  "Home",
  "PageDown",
  "PageUp",
] satisfies GridKey[]);

function isGridKey(key: string): key is GridKey {
  return gridKeys.has(key);
}

/**
 * A grid of pressables with one Tab stop, moved by the keyboard without
 * selecting. Listens on the node, react-native-web's `View` forwarding no
 * `onKeyDown`.
 */
export function useGridFocus({
  tabStop,
  focusOnMount,
  onMoveKey,
}: UseGridFocusParams): GridFocus {
  const [gridNode, setGridNode] = useState<ComponentRef<typeof RNView> | null>(
    null,
  );
  const focusTabStopRef = useRef(focusOnMount);

  const onKeyDown = useEffectEvent((event: KeyboardEvent): void => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (!isGridKey(event.key)) return;
    event.preventDefault();
    if (onMoveKey(event.key, event.shiftKey)) focusTabStopRef.current = true;
  });

  useEffect(() => {
    const grid = gridNode as HTMLElement | null;
    if (!grid) return undefined;
    const listener = (event: KeyboardEvent): void => {
      onKeyDown(event);
    };
    grid.addEventListener("keydown", listener);
    return () => {
      grid.removeEventListener("keydown", listener);
    };
  }, [gridNode]);

  useEffect(() => {
    const grid = gridNode as HTMLElement | null;
    if (!grid || !focusTabStopRef.current) return;
    focusTabStopRef.current = false;
    grid.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }, [gridNode, tabStop]);

  return {
    gridRef: setGridNode,
    getTabIndex: (item) => (item === tabStop ? 0 : -1),
  };
}
