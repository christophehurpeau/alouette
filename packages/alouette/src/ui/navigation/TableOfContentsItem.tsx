import { Children, type ReactNode, use, useEffect } from "react";
import type { GestureResponderEvent } from "react-native";
import { tv } from "../../core/tv";
import { PressableBox } from "../actions/PressableBox";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import {
  TableOfContentsLevelContext,
  useTableOfContentsContext,
} from "./TableOfContentsContext";

// Every row starts at the rail whatever its level, so its ground and the marker
// stay aligned: only the label is indented. The marker covers the rail, one
// `xxs` and its 1px out of the row, which drops `soft`'s clip for it. It answers
// the hover as well: the list has no surface, and in light mode the soft hover
// ground is the very ground of the screen.
const tableOfContentsItemVariants = tv({
  slots: {
    pressable:
      "relative justify-center overflow-visible rounded-xs pr-s py-control-inset min-h-control-md",
    marker:
      "absolute inset-y-xxs -left-[6px] w-[3px] rounded-full transition-[opacity,background-color] duration-fast ease-standard",
    label: "select-none text-sm transition-[color] duration-fast ease-standard",
    mark: "h-[3px] rounded-full transition-[width,background-color] duration-fast ease-standard",
  },
  variants: {
    current: {
      true: {
        marker: "bg-accent opacity-100",
        label: "text-accent",
        mark: "w-[24px] bg-accent",
      },
      false: {
        marker: "bg-border-sharp opacity-0 group-hover:opacity-100",
        // The last one is the section around the current sub-section, whose
        // list comes right after the pressable.
        label:
          "text-muted group-hover:text-sharp group-focus-visible:text-sharp web:group-has-[+*_[aria-current=location]]:text-sharp",
        mark: "bg-border-sharp",
      },
    },
    level: {
      1: { pressable: "pl-s" },
      2: { pressable: "pl-l" },
      3: { pressable: "pl-[36px]" },
    },
  },
  compoundVariants: [
    { current: false, level: 1, class: { mark: "w-[16px]" } },
    { current: false, level: 2, class: { mark: "w-[12px]" } },
    { current: false, level: 3, class: { mark: "w-[8px]" } },
  ],
  defaultVariants: { current: false, level: 1 },
});

export interface TableOfContentsItemProps {
  /** `id` of the section's heading, or of the section itself. */
  value: string;
  /** Defaults to `#value`; web only. */
  href?: string;
  /** Title of the section. */
  label: string;
  /**
   * Called on press, before the navigation. On web `event.preventDefault()`
   * cancels it.
   */
  onPress?: (event: GestureResponderEvent) => void;
  /** `TableOfContentsItem`s of its sub-sections. */
  children?: ReactNode;
}

/** One section of a `TableOfContents`, above the items of its sub-sections. */
export function TableOfContentsItem({
  value,
  href = `#${value}`,
  label,
  onPress,
  children,
}: TableOfContentsItemProps): ReactNode {
  const {
    value: currentValue,
    addSection,
    pressSection,
    presentation,
  } = useTableOfContentsContext();
  const level = use(TableOfContentsLevelContext);
  const current = currentValue === value;
  // Deeper levels keep the last indent, for the label to keep its width.
  const styles = tableOfContentsItemVariants({
    current,
    level: level === 1 || level === 2 ? level : 3,
  });

  useEffect(() => addSection(value), [addSection, value]);

  const subSections =
    Children.toArray(children).length > 0 ? (
      <TableOfContentsLevelContext value={level + 1}>
        {presentation === "mark" ? (
          children
        ) : (
          <View role="list">{children}</View>
        )}
      </TableOfContentsLevelContext>
    ) : null;

  if (presentation === "mark") {
    return (
      <>
        <View className={styles.mark()} />
        {subSections}
      </>
    );
  }

  return (
    <View role="listitem">
      <PressableBox
        variant="soft"
        href={href}
        aria-current={current ? "location" : undefined}
        className={styles.pressable()}
        onPress={(event) => {
          pressSection({ id: value, href, event, onPress });
        }}
      >
        <View className={styles.marker()} />
        <Text numberOfLines={2} className={styles.label()}>
          {label}
        </Text>
      </PressableBox>
      {subSections}
    </View>
  );
}
