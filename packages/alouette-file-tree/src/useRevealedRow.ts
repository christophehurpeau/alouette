import {
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { FlatList, FlatListProps, LayoutChangeEvent } from "react-native";

interface RevealedRow {
  listProps: Pick<FlatListProps<string>, "getItemLayout"> &
    Required<
      Pick<
        FlatListProps<string>,
        "onViewableItemsChanged" | "viewabilityConfig"
      >
    > & {
      /** Untyped by alouette's `FlatList`, which forwards it. */
      ref: RefObject<FlatList<string> | null>;
    };
  onRowLayout: (event: LayoutChangeEvent) => void;
  /** The row is under the pointer: the list stays where it is. */
  onRowPress: (path: string) => void;
}

/** A row cut by the edge is not in view; short of 100 for a fraction of a pixel. */
const viewabilityConfig = { itemVisiblePercentThreshold: 99 };

/**
 * Brings the row of `selectedPath` into view, unless it already is. The rows
 * are all as high as the first one measured, which tells where a row is before
 * the list has rendered its way to it.
 */
export const useRevealedRow = (
  paths: readonly string[],
  selectedPath: string | null,
): RevealedRow => {
  const ref = useRef<FlatList<string>>(null);
  const visiblePathsRef = useRef<ReadonlySet<string>>(new Set());
  const pressedPathRef = useRef<string | null>(null);
  const [rowHeight, setRowHeight] = useState(0);
  const index = selectedPath === null ? -1 : paths.indexOf(selectedPath);
  const indexRef = useRef(index);
  const canReveal = index !== -1 && rowHeight > 0;

  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  useEffect(() => {
    const wasPressed = selectedPath === pressedPathRef.current;
    pressedPathRef.current = null;
    if (selectedPath === null || !canReveal || wasPressed) return undefined;
    // Once the list is as long as all its rows, and has told which it shows.
    const frame = requestAnimationFrame(() => {
      if (visiblePathsRef.current.has(selectedPath)) return;
      ref.current?.scrollToIndex({
        index: indexRef.current,
        viewPosition: 0.5,
        animated: false,
      });
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [selectedPath, canReveal]);

  return {
    listProps: {
      ref,
      viewabilityConfig,
      // The list refuses another function once mounted.
      onViewableItemsChanged: useCallback(({ viewableItems }) => {
        visiblePathsRef.current = new Set(
          viewableItems.map(({ item }: { item: string }) => item),
        );
        // Pressed, refused by the app, then scrolled away: no longer in view.
        if (!visiblePathsRef.current.has(pressedPathRef.current ?? "")) {
          pressedPathRef.current = null;
        }
      }, []),
      getItemLayout: useMemo(
        () =>
          rowHeight === 0
            ? undefined
            : (_, rowIndex) => ({
                length: rowHeight,
                offset: rowHeight * rowIndex,
                index: rowIndex,
              }),
        [rowHeight],
      ),
    },
    onRowLayout: useCallback(({ nativeEvent }) => {
      setRowHeight(nativeEvent.layout.height);
    }, []),
    onRowPress: useCallback((path) => {
      pressedPathRef.current = path;
    }, []),
  };
};
