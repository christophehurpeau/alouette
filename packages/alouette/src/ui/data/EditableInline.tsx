import { PencilSimpleRegularIcon } from "alouette-icons/phosphor-icons/PencilSimple";
import type { ReactNode } from "react";
import { tv } from "../../core/tv";
import { PressableBox, type PressableBoxProps } from "../actions/PressableBox";
import type { SVGIconElement } from "../primitives/Icon";
import { Icon } from "../primitives/Icon";
import { View } from "../primitives/View";

const editableInlineVariants = tv({
  slots: {
    // Its own row, so the button is as wide as its value in a column and
    // aligned by the parent in a row.
    root: "min-w-0 shrink flex-row",
    // The ground overflows the value, which keeps the place and the height of a
    // plain text. The soft hover is the very tone of the screen in light mode,
    // hence the next step of the family.
    button:
      "-my-xxs -ml-xs min-w-0 shrink flex-row items-center gap-xs rounded-xs px-xs py-xxs hover:bg-interactive-soft-active",
    icon: "shrink-0",
  },
  variants: {
    forced: {
      true: {},
      // Native has no hover to reveal the icon, nor has a touch screen.
      false: {
        icon: "web:opacity-0 web:transition-opacity web:duration-fast web:ease-standard web:group-hover:opacity-100 web:group-focus-visible:opacity-100 web:[@media(hover:none)]:opacity-100",
      },
    },
    hovered: {
      true: { button: "bg-interactive-soft-active" },
      false: {},
    },
  },
});

export interface EditableInlineProps {
  /** The value: inline content, never a pressable. A `shrink` text truncates. */
  children: ReactNode;
  /**
   * Names the button in place of its content, so it has to hold the visible
   * value: "Edit due date, 12 August".
   */
  editAriaLabel: string;
  /** Glyph shown beside the value. Defaults to a pencil. */
  editIcon?: SVGIconElement;
  /** Pins an interaction state. In a Storybook only. */
  forceStyle?: PressableBoxProps["forceStyle"];
  /** The value was pressed: open the editor. */
  onEdit: () => void;
}

/**
 * A short value which is its own edit button: its ground comes with the pointer,
 * its icon with the pointer or the keyboard focus. The room of the icon is kept,
 * so nothing moves. Owns no editor, like EditableItem, whose edit button is always visible.
 */
export function EditableInline({
  children,
  editAriaLabel,
  editIcon = <PencilSimpleRegularIcon />,
  forceStyle,
  onEdit,
}: EditableInlineProps): ReactNode {
  const styles = editableInlineVariants({
    forced: forceStyle !== undefined,
    hovered: forceStyle === "hover",
  });

  return (
    <View className={styles.root()}>
      <PressableBox
        variant="soft"
        forceStyle={forceStyle}
        // Brings the line of text to a full touch target on native.
        hitSlop={8}
        className={styles.button()}
        aria-label={editAriaLabel}
        onPress={onEdit}
      >
        {children}
        <View className={styles.icon()}>
          <Icon icon={editIcon} size={16} className="text-muted" />
        </View>
      </PressableBox>
    </View>
  );
}
