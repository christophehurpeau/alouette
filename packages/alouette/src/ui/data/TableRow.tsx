import { CaretRightRegularIcon } from "alouette-icons/phosphor-icons/CaretRight";
import type { ReactNode } from "react";
import { type GestureResponderEvent, Platform } from "react-native";
import { tv } from "../../core/tv";
import { PressableBox } from "../actions/PressableBox";
import { Icon } from "../primitives/Icon";
import { View } from "../primitives/View";
import { TableCellSlots } from "./TableContext";

const tableRowVariants = tv({
  slots: {
    // The hairline is above the row: the first one closes the header.
    row: "flex-row items-center min-h-control-md px-s border-t border-border-muted",
    // In the inset every row leaves at its end, so the columns of a pressable
    // row line up with those of a row that is not, and with the header.
    caret: "absolute right-[5px] inset-y-0 justify-center",
  },
  variants: {
    pressable: {
      true: {
        row: [
          // The hairlines stay put while the row is pressed.
          "active:translate-y-0",
          // The focus ring follows the corners of the frame, which clips it.
          "web:last:rounded-b-sm",
        ].join(" "),
      },
      false: {},
    },
  },
});

export interface TableRowProps {
  /**
   * Names a pressable row ("Open invoice 128"). Without it the row is announced
   * by the contents of all its cells.
   */
  "aria-label"?: string;
  /**
   * Makes the whole row pressable, with a caret at its end. A control in one of
   * its cells takes the press for itself.
   */
  onPress?: (event: GestureResponderEvent) => void;
  /** One `TableCell` per column, in the order of the header. */
  children: ReactNode;
}

/** A row of a `TableBody`. */
export function TableRow({
  "aria-label": ariaLabel,
  onPress,
  children,
}: TableRowProps): ReactNode {
  const styles = tableRowVariants({ pressable: onPress !== undefined });
  const cells = <TableCellSlots>{children}</TableCellSlots>;

  if (onPress === undefined) {
    return (
      <View role="row" aria-label={ariaLabel} className={styles.row()}>
        {cells}
      </View>
    );
  }
  return (
    <PressableBox
      variant="soft"
      // A cell needs a row around it on web. Native reads the pressable as a
      // single element, where only `button` says it can be pressed.
      role={Platform.OS === "web" ? "row" : "button"}
      aria-label={ariaLabel}
      className={styles.row()}
      onPress={onPress}
    >
      {cells}
      <View className={styles.caret()}>
        <Icon
          icon={<CaretRightRegularIcon />}
          size={14}
          className="text-muted"
        />
      </View>
    </PressableBox>
  );
}
