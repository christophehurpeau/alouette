import { RestrictToVerticalAxis } from "@dnd-kit/abstract/modifiers";
import {
  Accessibility,
  type DragDropManager,
  KeyboardSensor,
  PointerActivationConstraints,
  PointerSensor,
} from "@dnd-kit/dom";
import { DragDropProvider, useDragDropMonitor } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { Text } from "alouette";
import {
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReorderableDragScopeProps } from "./reorderableList.shared";

const sensors = [
  // On a handle there is nothing to scroll or to select: any pointer drags at
  // once, and a mere press lifts nothing.
  PointerSensor.configure({
    activationConstraints: () => [
      new PointerActivationConstraints.Distance({ value: 4 }),
    ],
  }),
  KeyboardSensor,
];

const modifiers = [RestrictToVerticalAxis];

type DragAnnouncerProps = Pick<ReorderableDragScopeProps, "labels" | "rows">;

/**
 * In place of dnd-kit's own announcer, which speaks English, names a row by its
 * id, and lives in the body, out of reach of a screen reader in a modal.
 */
function DragAnnouncer({ rows, labels }: DragAnnouncerProps): ReactNode {
  const [announcement, setAnnouncement] = useState("");
  const announcedIndexRef = useRef(-1);

  const announce = (
    text: "cancelled" | "dropped" | "moved" | "pickedUp",
    key: number | string,
    index: number,
  ): void => {
    const row = rows.find((candidate) => candidate.key === key);
    if (!row) return;
    announcedIndexRef.current = index;
    setAnnouncement(
      labels[text]({
        label: row.label,
        position: index + 1,
        count: rows.length,
      }),
    );
  };

  useDragDropMonitor({
    onDragStart: ({ operation: { source } }) => {
      if (isSortable(source)) announce("pickedUp", source.id, source.index);
    },
    // Fires again over the row itself, once the list has made room for it.
    onDragOver: ({ operation: { source, target } }) => {
      if (
        isSortable(source) &&
        source.id === target?.id &&
        source.index !== announcedIndexRef.current
      ) {
        announce("moved", source.id, source.index);
      }
    },
    onDragEnd: ({ operation: { source }, canceled }) => {
      if (!isSortable(source)) return;
      if (canceled) announce("cancelled", source.id, source.initialIndex);
      else announce("dropped", source.id, source.index);
    },
  });

  return (
    <Text role="status" aria-live="polite" className="sr-only">
      {announcement}
    </Text>
  );
}

/**
 * Escape cancels the drag, and nothing else: the dialog around the list would
 * close on it too. react-native-web's `Modal` listens to the key's release.
 */
function useEscapeCancelsDrag(
  draggingManagerRef: RefObject<DragDropManager | null>,
): void {
  useEffect(() => {
    const controller = new AbortController();
    const options = { capture: true, signal: controller.signal };
    let isReleaseAwaited = false;
    document.addEventListener(
      "keydown",
      (event) => {
        const manager = draggingManagerRef.current;
        if (manager === null || event.key !== "Escape") return;
        event.preventDefault();
        event.stopImmediatePropagation();
        isReleaseAwaited = true;
        manager.actions.stop({ event, canceled: true });
      },
      options,
    );
    document.addEventListener(
      "keyup",
      (event) => {
        if (!isReleaseAwaited || event.key !== "Escape") return;
        isReleaseAwaited = false;
        event.stopImmediatePropagation();
      },
      options,
    );
    return () => {
      controller.abort();
    };
  }, [draggingManagerRef]);
}

export function ReorderableDragScope({
  rows,
  labels,
  instructionsId,
  onMove,
  children,
}: ReorderableDragScopeProps): ReactNode {
  const draggingManagerRef = useRef<DragDropManager | null>(null);
  useEscapeCancelsDrag(draggingManagerRef);

  return (
    <DragDropProvider
      sensors={sensors}
      modifiers={modifiers}
      plugins={(defaults) =>
        defaults.filter((plugin) => plugin !== Accessibility)
      }
      onDragStart={(_event, manager) => {
        draggingManagerRef.current = manager;
      }}
      onDragEnd={({ operation: { source }, canceled }) => {
        draggingManagerRef.current = null;
        if (canceled || !isSortable(source)) return;
        if (source.initialIndex !== source.index) {
          onMove(source.initialIndex, source.index);
        }
      }}
    >
      {children}
      <Text nativeID={instructionsId} className="hidden">
        {labels.dragInstructions}
      </Text>
      <DragAnnouncer rows={rows} labels={labels} />
    </DragDropProvider>
  );
}
