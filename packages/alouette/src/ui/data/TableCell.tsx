import type { ReactNode } from "react";
import { tv } from "../../core/tv";
import {
  type TextTruncation,
  TruncatedText,
} from "../primitives/TruncatedText";
import { View } from "../primitives/View";
import { useTableColumn } from "./TableContext";
import { getCellText } from "./tableColumns";

const tableCellVariants = tv({
  slots: {
    content: "px-s py-control-inset",
    text: "text-sm",
  },
  variants: {
    align: {
      start: {},
      // Digits of one width, so the units line up from row to row.
      end: { text: "text-right tabular-nums" },
    },
    withText: { true: {}, false: {} },
  },
  compoundVariants: [
    // Not for text, which takes the width of the cell to be cut or wrapped.
    { align: "end", withText: false, className: { content: "items-end" } },
  ],
});

export interface TableCellProps {
  /**
   * Where a text longer than the cell is cut; `none` wraps it. Only for a cell
   * whose children are text.
   */
  truncation?: TextTruncation;
  /**
   * Classes of the cell. `py-0` around a control, whose height already fills
   * the row, keeps it as high as its siblings.
   */
  className?: string;
  /** A text, or any element: a `Badge`, a `Text` of its own style, a button. */
  children?: ReactNode;
}

/** One value of a `TableRow`, sized and aligned by its column. */
export function TableCell({
  truncation = "end",
  className,
  children,
}: TableCellProps): ReactNode {
  const { style, align } = useTableColumn();
  const text = getCellText(children);
  const styles = tableCellVariants({ align, withText: text !== undefined });

  return (
    <View role="cell" style={style}>
      {/* The padding stays off the cell itself: it would be a floor under its
          basis of 0, and the widths would no longer follow the weights. */}
      <View className={styles.content({ className })}>
        {text === undefined ? (
          children
        ) : (
          <TruncatedText truncation={truncation} className={styles.text()}>
            {text}
          </TruncatedText>
        )}
      </View>
    </View>
  );
}
