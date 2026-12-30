import { type ReactNode, use } from "react";
import { tv } from "../../core/tv";
import { Text } from "../primitives/Text";
import {
  type TextTruncation,
  TruncatedText,
} from "../primitives/TruncatedText";
import { View } from "../primitives/View";
import { ListItemDividedContext } from "./ListContext";

// The insets and the type of `PressableListItem`, so the two line up on one
// screen. The slots are centered on the row, like its caret.
const listItemVariants = tv({
  slots: {
    row: "min-h-control-md flex-row px-m",
    // A slot's inset is smaller than the text's: a small button or an avatar
    // beside a title leaves the row at the height of a row without one.
    leading: "shrink-0 justify-center py-xxs pr-sm",
    // The hairline is this column's own border: it starts where the text does,
    // whatever the width of the leading slot.
    body: "min-w-0 flex-1 flex-row items-center gap-sm",
    // Twice the inset, as a margin and a padding: 16px like
    // `PressableListItem`, 8px in a compact scope.
    text: "my-control-inset min-w-0 flex-1 gap-xxs py-control-inset",
    title: "font-body-bold",
    description: "text-sm text-muted",
    trailing: "shrink-0 py-xxs",
  },
  variants: {
    divided: {
      // The hairline overlaps the row above, so it adds nothing to the height.
      true: {
        row: "-mt-px",
        leading: "mt-px",
        body: "border-t border-border-muted",
      },
      false: {},
    },
  },
  defaultVariants: { divided: false },
});

export interface ListItemProps {
  title: string;
  /** Where a title too long for its line is cut, or `none` to wrap it. */
  titleTruncation?: TextTruncation;
  /** Muted inline text under the title, cut after two lines. */
  description?: ReactNode;
  /** An `Icon`, an `Avatar` or any node, before the text. */
  leading?: ReactNode;
  /**
   * A short `Text`, a `Badge`, a `Switch`, an `IconButton` or any node, after
   * the text. It keeps its width and the text gives way. A control here is
   * named by its own `aria-label`: the row takes no press and names nothing.
   */
  trailing?: ReactNode;
  /** Content of the text column, under the title and the description. */
  children?: ReactNode;
  /**
   * Hairline above the row. `List` sets it; a row of a `FlatList` passes
   * `divided={index > 0}`.
   */
  divided?: boolean;
  className?: string;
}

/**
 * One row of a `List` or of a `FlatList`, display-only: a row that opens
 * something is a `PressableListItem`.
 */
export function ListItem({
  title,
  titleTruncation = "end",
  description,
  leading,
  trailing,
  children,
  divided: dividedProp,
  className,
}: ListItemProps): ReactNode {
  const dividedByList = use(ListItemDividedContext);
  const styles = listItemVariants({ divided: dividedProp ?? dividedByList });

  return (
    <View role="listitem" className={styles.row({ className })}>
      {leading ? <View className={styles.leading()}>{leading}</View> : null}
      <View className={styles.body()}>
        <View className={styles.text()}>
          <TruncatedText
            truncation={titleTruncation}
            className={styles.title()}
          >
            {title}
          </TruncatedText>
          {description ? (
            <Text numberOfLines={2} className={styles.description()}>
              {description}
            </Text>
          ) : null}
          {children}
        </View>
        {trailing ? (
          <View className={styles.trailing()}>{trailing}</View>
        ) : null}
      </View>
    </View>
  );
}
