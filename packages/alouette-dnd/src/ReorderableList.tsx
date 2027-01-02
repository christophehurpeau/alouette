import { IconButton, View } from "alouette";
import { ArrowDownRegularIcon } from "alouette-icons/phosphor-icons/ArrowDown";
import { ArrowUpRegularIcon } from "alouette-icons/phosphor-icons/ArrowUp";
import { TrashRegularIcon } from "alouette-icons/phosphor-icons/Trash";
import { type ReactNode, useEffect, useId, useRef } from "react";
import { Platform } from "react-native";
import { ReorderableDragScope } from "./ReorderableDragScope";
import { ReorderableRowFrame } from "./ReorderableRowFrame";
import { defaultReorderableListLabels } from "./defaultReorderableListLabels";
import { type PressableElement, moveFocusTo } from "./moveFocusTo";
import { getNeighborIndex, moveItem } from "./reorder";
import type { ReorderableListLabels } from "./reorderableList.shared";

export interface ReorderableListProps<Item> {
  /** The items, in their current order. */
  items: readonly Item[];
  /** Stable, and unique in the list. */
  getKey: (item: Item) => string;
  /** Names the row, and what its controls act on. */
  getLabel: (item: Item) => string;
  /** Names the list, unless a visible title does (`aria-labelledby`). */
  "aria-label"?: string;
  /** Id of the visible title naming the list. */
  "aria-labelledby"?: string;
  /** Renders the content of a row, between its controls. */
  render: (params: { item: Item; index: number }) => ReactNode;
  /** Under the row and its controls, on the whole width. */
  renderBelow?: (params: { item: Item; index: number }) => ReactNode;
  /** The list is controlled: render it with the items given here. */
  onReorder: (items: readonly Item[]) => void;
  /** Adds a remove button to each row. */
  onRemove?: (item: Item) => void;
  /**
   * `false` leaves out the up and down buttons on web, for rows with no room
   * for them. The handle still works with the keyboard, but dragging is then
   * the only way to move a row with a pointer. Native, which has no handle,
   * always shows them.
   */
  withMoveButtons?: boolean;
  /**
   * `false` leaves out the lines between the rows, for contents with a frame of
   * their own (a field, a card).
   */
  withSeparators?: boolean;
  /** Translates the list, in English by default. */
  labels?: Partial<ReorderableListLabels>;
}

type RowControl = "down" | "remove" | "up";

const toControlKey = (itemKey: string, control: RowControl): string =>
  `${control}:${itemKey}`;

/**
 * Rows the user puts in order: dragged by their handle on web, with a pointer
 * or the keyboard, and moved one step at a time by buttons on every platform.
 * The focus follows the row moved by a button, to the other button once an end
 * is reached, and goes to the neighbor of a removed row.
 */
export function ReorderableList<Item>({
  items,
  getKey,
  getLabel,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  render,
  renderBelow,
  onReorder,
  onRemove,
  withMoveButtons = true,
  withSeparators = true,
  labels: labelsProp,
}: ReorderableListProps<Item>): ReactNode {
  const labels = { ...defaultReorderableListLabels, ...labelsProp };
  const instructionsId = useId();
  const controlsRef = useRef(new Map<string, PressableElement>());
  const nextFocusRef = useRef<string | undefined>(undefined);
  const count = items.length;
  const hasMoveButtons = withMoveButtons || Platform.OS !== "web";

  useEffect(() => {
    if (nextFocusRef.current === undefined) return;
    const control = controlsRef.current.get(nextFocusRef.current);
    nextFocusRef.current = undefined;
    if (control) moveFocusTo(control);
  }, [items]);

  const registerControl =
    (itemKey: string, control: RowControl) =>
    (element: PressableElement | null): void => {
      const controlKey = toControlKey(itemKey, control);
      if (element) controlsRef.current.set(controlKey, element);
      else controlsRef.current.delete(controlKey);
    };

  function moveByButton(from: number, direction: "down" | "up"): void {
    const to = direction === "up" ? from - 1 : from + 1;
    const isAtEnd = to === 0 || to === count - 1;
    const opposite = direction === "up" ? "down" : "up";
    nextFocusRef.current = toControlKey(
      getKey(items[from]!),
      isAtEnd ? opposite : direction,
    );
    onReorder(moveItem(items, from, to));
  }

  function removeItem(item: Item, index: number): void {
    const neighborIndex = getNeighborIndex(count, index);
    nextFocusRef.current =
      neighborIndex === undefined
        ? undefined
        : toControlKey(getKey(items[neighborIndex]!), "remove");
    onRemove?.(item);
  }

  return (
    <ReorderableDragScope
      rows={items.map((item) => ({ key: getKey(item), label: getLabel(item) }))}
      labels={labels}
      instructionsId={instructionsId}
      onMove={(from, to) => {
        onReorder(moveItem(items, from, to));
      }}
    >
      <View role="list" aria-label={ariaLabel} aria-labelledby={ariaLabelledBy}>
        {items.map((item, index) => {
          const itemKey = getKey(item);
          const place = { label: getLabel(item), position: index + 1, count };

          return (
            <ReorderableRowFrame
              key={itemKey}
              itemKey={itemKey}
              index={index}
              label={place.label}
              dragLabel={labels.drag(place)}
              instructionsId={instructionsId}
              canMove={count > 1}
              withSeparators={withSeparators}
              below={renderBelow?.({ item, index })}
            >
              <View className="flex-row flex-wrap items-center gap-xs">
                <View className="grow shrink basis-[100px]">
                  {render({ item, index })}
                </View>
                {hasMoveButtons || onRemove ? (
                  <View className="flex-row items-center gap-xxs ml-auto">
                    {hasMoveButtons ? (
                      <>
                        <IconButton
                          ref={registerControl(itemKey, "up")}
                          size="sm"
                          variant="soft"
                          accent="neutral"
                          icon={<ArrowUpRegularIcon />}
                          aria-label={labels.moveUp(place)}
                          disabled={index === 0}
                          onPress={() => {
                            moveByButton(index, "up");
                          }}
                        />
                        <IconButton
                          ref={registerControl(itemKey, "down")}
                          size="sm"
                          variant="soft"
                          accent="neutral"
                          icon={<ArrowDownRegularIcon />}
                          aria-label={labels.moveDown(place)}
                          disabled={index === count - 1}
                          onPress={() => {
                            moveByButton(index, "down");
                          }}
                        />
                      </>
                    ) : null}
                    {onRemove ? (
                      <IconButton
                        ref={registerControl(itemKey, "remove")}
                        size="sm"
                        variant="soft"
                        accent="danger"
                        icon={<TrashRegularIcon />}
                        aria-label={labels.remove(place)}
                        onPress={() => {
                          removeItem(item, index);
                        }}
                      />
                    ) : null}
                  </View>
                ) : null}
              </View>
            </ReorderableRowFrame>
          );
        })}
      </View>
    </ReorderableDragScope>
  );
}
