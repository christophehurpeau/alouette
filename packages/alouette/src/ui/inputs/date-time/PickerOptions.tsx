import { type ReactNode, useState } from "react";
import { controlHeightsPx } from "../../../controlSizes";
import { useDensity } from "../../../core/DensityContext";
import { tv } from "../../../core/tv";
import { ScrollView } from "../../primitives/ScrollView";
import { View, type ViewProps } from "../../primitives/View";
import { PickerCell } from "./PickerCell";
import { moveOption } from "./optionKeys";
import { useGridFocus } from "./useGridFocus";
import { useScrollToSelected } from "./useScrollToSelected";

export interface PickerOption {
  value: number;
  text: string;
  disabled: boolean;
}

const pickerOptionsVariants = tv({
  slots: { list: "", option: "" },
  variants: {
    columns: {
      1: { option: "min-w-[56px]" },
      4: { list: "flex-row flex-wrap", option: "w-1/4" },
    },
  },
});

// `listbox` is missing from react-native's `Role`; native ignores it.
const listboxRole = "listbox" as string as ViewProps["role"];

export interface PickerOptionsProps {
  "aria-label": string;
  options: PickerOption[];
  selectedValue: number | undefined;
  /** Marked as the present one (this year). */
  currentValue?: number;
  /** Shown first, and holding the Tab stop, while nothing is selected. */
  initialValue?: number;
  columns: 1 | 4;
  focusOnMount: boolean;
  className?: string;
  onPick: (value: number) => void;
}

/** A scrolling listbox of short values, opened on the selected one. */
export function PickerOptions({
  "aria-label": ariaLabel,
  options,
  selectedValue,
  currentValue,
  initialValue,
  columns,
  focusOnMount,
  className,
  onPick,
}: PickerOptionsProps): ReactNode {
  const density = useDensity();
  const [focusedValue, setFocusedValue] = useState<number>();
  const isEnabledValue = (value: number | undefined): boolean =>
    options.some((option) => option.value === value && !option.disabled);
  const tabStop =
    [focusedValue, selectedValue, initialValue].find(isEnabledValue) ??
    options.find((option) => !option.disabled)?.value ??
    -1;
  const tabStopIndex = options.findIndex((option) => option.value === tabStop);
  const { gridRef, getTabIndex } = useGridFocus({
    tabStop,
    focusOnMount,
    onMoveKey: (key) => {
      const next = moveOption({
        enabled: options.map((option) => !option.disabled),
        index: tabStopIndex,
        key,
        columns,
      });
      if (next === tabStopIndex) return false;
      setFocusedValue(options[next]!.value);
      return true;
    },
  });
  const scrollProps = useScrollToSelected({
    row: Math.max(0, Math.floor(tabStopIndex / columns)),
    rowHeight: controlHeightsPx[density].md,
  });
  const styles = pickerOptionsVariants({ columns });

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      className={className}
      {...scrollProps}
    >
      <View
        ref={gridRef}
        role={listboxRole}
        aria-label={ariaLabel}
        className={styles.list()}
      >
        {options.map(({ value, text, disabled }) => (
          <PickerCell
            key={value}
            role="option"
            aria-selected={value === selectedValue}
            text={text}
            selected={value === selectedValue}
            current={value === currentValue}
            disabled={disabled}
            tabIndex={disabled ? undefined : getTabIndex(value)}
            className={styles.option()}
            onPress={() => {
              setFocusedValue(value);
              onPick(value);
            }}
          />
        ))}
      </View>
    </ScrollView>
  );
}
