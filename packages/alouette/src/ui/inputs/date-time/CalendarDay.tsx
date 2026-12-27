import type { ReactNode } from "react";
import { Platform } from "react-native";
import { tv } from "../../../core/tv";
import { View, type ViewProps } from "../../primitives/View";
import { PickerCell } from "./PickerCell";
import type { DayRangeState } from "./dateRange";
import { isoDateParts } from "./isoDate";

export const calendarCellClassName = "flex-1 h-control-md";

// The band runs under the chips, from edge to edge of the cells it crosses, and
// stops on the chip at its two ends.
const bandVariants = tv({
  base: "absolute inset-y-xxs bg-lowered",
  variants: {
    bandStart: { true: "left-xxs rounded-l-full", false: "left-0" },
    bandEnd: { true: "right-xxs rounded-r-full", false: "right-0" },
  },
});

// `gridcell` is missing from react-native's `Role`; native ignores it.
const gridCellRole = "gridcell" as string as ViewProps["role"];

export interface CalendarDayProps {
  date: string;
  /** Its accessible name, the date in full. */
  label: string;
  rangeState: DayRangeState;
  today: boolean;
  disabled: boolean;
  tabIndex: -1 | 0 | undefined;
  onPress: () => void;
  onHoverIn?: () => void;
}

export function CalendarDay({
  date,
  label,
  rangeState: { endpoint, inRange, bandStart, bandEnd },
  today,
  disabled,
  tabIndex,
  onPress,
  onHoverIn,
}: CalendarDayProps): ReactNode {
  const selected = endpoint || inRange;
  // On web the state belongs to the grid cell: a `button` has no
  // `aria-selected`. Native reads the pressable only.
  const nativeStateProps =
    Platform.OS === "web"
      ? undefined
      : { "aria-selected": selected, "aria-disabled": disabled };
  const currentProps = { "aria-current": today ? "date" : undefined };
  return (
    <View
      role={gridCellRole}
      aria-selected={selected}
      aria-disabled={disabled}
      className={calendarCellClassName}
    >
      {inRange ? (
        <View className={bandVariants({ bandStart, bandEnd })} />
      ) : null}
      <PickerCell
        role="button"
        text={String(isoDateParts(date).day)}
        aria-label={label}
        selected={endpoint}
        current={today}
        unavailable={disabled}
        tabIndex={tabIndex}
        {...currentProps}
        {...nativeStateProps}
        onPress={onPress}
        onHoverIn={disabled ? undefined : onHoverIn}
      />
    </View>
  );
}
