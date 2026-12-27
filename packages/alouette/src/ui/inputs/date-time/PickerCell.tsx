import type { ReactNode } from "react";
import { tv } from "../../../core/tv";
import { InteractiveBox, type InteractiveBoxProps } from "../../containers/Box";
import { Text } from "../../primitives/Text";
import { View } from "../../primitives/View";

// The chip is inset by the focus ring (2px offset + 2px width): the ring stays
// in its own cell, where neither the next cell nor a scroller cuts it.
const pickerCellVariants = tv({
  slots: {
    cell: "group h-control-md p-xxs",
    chip: "h-full w-full flex-center rounded-full transition-[background-color] duration-fast ease-standard group-focus-visible:focus-ring",
    text: "text-base",
    currentMark: "absolute bottom-[3px] w-[4px] h-[4px] rounded-full",
  },
  variants: {
    selected: { true: { text: "font-body-bold" }, false: {} },
    unavailable: {
      true: { cell: "cursor-not-allowed opacity-70" },
      false: {},
    },
    current: { true: { text: "font-body-bold" }, false: {} },
  },
  compoundVariants: [
    {
      selected: true,
      unavailable: false,
      class: {
        chip: "bg-interactive-filled-pressable group-hover:bg-interactive-filled-hover group-active:bg-interactive-filled-active",
        text: "text-on-accent",
        currentMark: "bg-on-accent",
      },
    },
    {
      selected: false,
      unavailable: false,
      class: {
        chip: "bg-interactive-soft-pressable group-hover:bg-interactive-soft-hover group-active:bg-interactive-soft-active",
        text: "text-sharp",
        currentMark: "bg-accent",
      },
    },
    {
      selected: true,
      unavailable: true,
      class: {
        chip: "bg-interactive-filled-disabled",
        text: "text-disabled-sharp",
        currentMark: "bg-disabled-sharp",
      },
    },
    {
      selected: false,
      unavailable: true,
      class: {
        chip: "bg-transparent",
        text: "text-disabled-sharp",
        currentMark: "bg-disabled-sharp",
      },
    },
  ],
  defaultVariants: { selected: false, unavailable: false, current: false },
});

export interface PickerCellProps extends Omit<
  InteractiveBoxProps,
  "children" | "withFocusVisibleOutline" | "withPressEffect"
> {
  text: string;
  selected: boolean;
  /** Cannot be picked, but unlike `disabled` stays in the keyboard's way. */
  unavailable?: boolean;
  /** Today, this year: marked whether selected or not. */
  current?: boolean;
}

/** One value of a picker: a day, a year, an hour. */
export function PickerCell({
  text,
  selected,
  unavailable = false,
  current = false,
  disabled,
  className,
  onPress,
  ...props
}: PickerCellProps): ReactNode {
  const styles = pickerCellVariants({
    selected,
    current,
    unavailable: disabled === true || unavailable,
  });
  return (
    <InteractiveBox
      withFocusVisibleOutline={false}
      withPressEffect={!unavailable}
      disabled={disabled}
      className={styles.cell({ className })}
      onPress={unavailable ? undefined : onPress}
      {...props}
    >
      <View className={styles.chip()}>
        <Text numberOfLines={1} className={styles.text()}>
          {text}
        </Text>
        {current ? <View className={styles.currentMark()} /> : null}
      </View>
    </InteractiveBox>
  );
}
