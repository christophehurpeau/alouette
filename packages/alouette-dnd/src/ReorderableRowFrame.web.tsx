import { useSortable } from "@dnd-kit/react/sortable";
import { IconButton, View, tv } from "alouette";
import { DotsSixVerticalRegularIcon } from "alouette-icons/phosphor-icons/DotsSixVertical";
import type { ComponentRef, ReactNode, Ref } from "react";
import type { View as RNView } from "react-native";
import type { ReorderableRowFrameProps } from "./reorderableList.shared";

// react-native-web's ref is the element itself.
type ViewRef = Ref<ComponentRef<typeof RNView>>;

// The outline is what parts a lifted row from a ground of its own color, the
// panel of a dialog.
const rowVariants = tv({
  base: "gap-xs py-xs transition-shadow duration-fast ease-standard data-dnd-dragging:rounded-sm data-dnd-dragging:bg-highlight data-dnd-dragging:shadow-l data-dnd-dragging:outline data-dnd-dragging:outline-border-muted",
  variants: {
    withSeparators: {
      true: "border-border-muted not-first:border-t data-dnd-dragging:border-transparent",
      false: "",
    },
  },
});

/**
 * dnd-kit moves the row in the DOM while it is dragged, ahead of React: what
 * depends on its place (the separator) or on the drag is styled in CSS only.
 */
export function ReorderableRowFrame({
  itemKey,
  index,
  label,
  dragLabel,
  instructionsId,
  canMove,
  withSeparators,
  below,
  children,
}: ReorderableRowFrameProps): ReactNode {
  const { ref, handleRef } = useSortable({
    id: itemKey,
    index,
    disabled: !canMove,
  });

  return (
    <View
      ref={ref as unknown as ViewRef}
      role="listitem"
      aria-label={label}
      className={rowVariants({ withSeparators })}
    >
      <View className="flex-row items-center gap-xs">
        <IconButton
          ref={handleRef as unknown as ViewRef}
          size="sm"
          variant="soft"
          accent="neutral"
          icon={<DotsSixVerticalRegularIcon />}
          aria-label={dragLabel}
          aria-describedby={canMove ? instructionsId : undefined}
          disabled={!canMove}
          className={canMove ? "cursor-grab touch-none" : undefined}
        />
        <View className="grow shrink basis-0">{children}</View>
      </View>
      {below}
    </View>
  );
}
