import type { ReactNode } from "react";
import { tv } from "../../core/tv";
import { View } from "../primitives/View";
import { ListItemDividedContext } from "./ListContext";

const listVariants = tv({
  variants: {
    // Every row draws its hairline 1px above itself, so the first one is over
    // the top edge, where the list clips it. A row then needs not know its
    // place, which a fragment, a component rendering several rows or one
    // rendering nothing would hide; `:first-child` does not exist on native.
    divided: { true: "overflow-hidden", false: "" },
  },
});

export interface ListProps {
  /** Names the list, when no visible heading does. */
  "aria-label"?: string;
  /** Id of the visible heading naming the list. */
  "aria-labelledby"?: string;
  /**
   * Draws a hairline between two rows, from the text column of the row under
   * it: never above the first row nor below the last.
   */
  divided?: boolean;
  /** `ListItem`s. */
  children?: ReactNode;
  /** Margins and width. A padding goes on the parent: the rows have theirs. */
  className?: string;
}

/**
 * Rows of content that are read, not pressed. It draws no surface: put it in a
 * `<Box className="surface p-0">`, or straight on the page. It renders every
 * row: a long list is a `FlatList` / `ScreenFlatList` whose `renderItem` returns
 * a `ListItem`.
 */
export function List({
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  divided = false,
  children,
  className,
}: ListProps): ReactNode {
  return (
    <View
      role="list"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className={listVariants({ divided, className })}
    >
      <ListItemDividedContext value={divided}>
        {children}
      </ListItemDividedContext>
    </View>
  );
}
