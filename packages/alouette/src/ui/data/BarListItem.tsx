import { CaretRightRegularIcon } from "alouette-icons/phosphor-icons/CaretRight";
import { type ReactNode, useEffect } from "react";
import { Platform } from "react-native";
import { tv } from "../../core/tv";
import { PressableBox, type PressableBoxProps } from "../actions/PressableBox";
import { CountText } from "../primitives/CountText";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { useBarListContext } from "./BarListContext";
import { barRatio, valueTextOf } from "./barListRows";

// The bar is a pale tone of the accent under the sharp ink, never the accent's
// fill: the label runs past the end of a short bar onto the row's own ground,
// so one ink has to read on both. `interactive-soft-active` is the only ground
// token holding a pale step in light mode (4) and a dim one in dark (6) that
// keeps the sharp ink above 4.5:1 in every accent: `border-muted` and the
// `interactive-tonal-*` hover are a step further in dark, 4.2:1 on warning.
//
// It is inset 4px from the row's edges, so the bars of two rows stay apart
// while the pressable grounds are full height, and the ground and its inset
// focus ring show around the bar.
const barListItemVariants = tv({
  slots: {
    frame: "flex-row items-center gap-s min-h-control-md",
    track:
      "relative flex-1 min-w-0 self-stretch flex-row items-center gap-xs px-xs",
    bar: "absolute left-0 inset-y-xxs rounded-xs bg-interactive-soft-active transition-[width] duration-progress ease-standard",
    icon: "relative shrink-0",
    label: "shrink min-w-0 text-base",
    // The width is the widest value's in every row, so the tracks are equal and
    // the bars compare. Half the row at most, for the label to keep the rest.
    valueColumn: "shrink-0 max-w-[50%] items-end",
    valueSizer: "h-0 overflow-hidden text-base tabular-nums",
    value: "max-w-full text-base tabular-nums",
    caretSlot: "size-[16px] shrink-0",
    caret: "text-muted",
  },
  variants: {
    // A small value still shows: a pixel of nothing would read as zero.
    empty: { true: {}, false: { bar: "min-w-[4px]" } },
    // The press keeps the hover ground: the press one is the bar's own tone,
    // which would dissolve into it.
    pressable: {
      true: { frame: "rounded-xs active:bg-interactive-soft-hover" },
      false: {},
    },
    // Shared by every row of a list holding a pressable one, so their bars and
    // values line up.
    interactiveList: { true: { frame: "px-xxs" }, false: {} },
  },
});

export interface BarListItemProps {
  /** Lies on the bar, cut to one line. */
  label: string;
  /** Sizes the bar. Zero and negative values draw none. */
  value: number;
  /** The value as shown and announced ("1,204", "38%"). Defaults to `value`. */
  valueLabel?: string;
  icon?: SVGIconElement;
  /**
   * Destination, making the row a real `<a>` on web; native ignores it and
   * routes from `onPress`. A router's `<Link asChild>` injects both.
   */
  href?: string;
  /**
   * Makes the row a button, or handles the press of a row with an `href`. A
   * handler that navigates on web must call `event.preventDefault()`, as
   * routers do.
   */
  onPress?: PressableBoxProps["onPress"];
}

/** One row of a {@link BarList}, pressable with an `href` or an `onPress`. */
export function BarListItem({
  label,
  value,
  valueLabel,
  icon,
  href,
  onPress,
}: BarListItemProps): ReactNode {
  const {
    max,
    isMaxDerived,
    valueShapes,
    interactive: listInteractive,
  } = useBarListContext();
  const pressable = href !== undefined || onPress !== undefined;
  const interactiveList = listInteractive || pressable;
  const ratio = barRatio(value, max);
  const styles = barListItemVariants({
    empty: ratio === 0,
    pressable,
    interactiveList,
  });
  const accessibleText = `${label}, ${valueTextOf({ value, valueLabel })}`;

  // Only a row the list could not read exceeds the max it derived.
  const isUnread = isMaxDerived && value > max;
  useEffect(() => {
    if (process.env.NODE_ENV === "production" || !isUnread) return;
    console.warn(
      `[Alouette] BarList cannot read the value of "${label}", rendered by a component of its own, so its bar is not to scale. Pass max to BarList.`,
    );
  }, [isUnread, label]);

  const content = (
    <>
      <View className={styles.track()}>
        <View
          aria-hidden
          className={styles.bar()}
          style={{ width: `${ratio * 100}%` }}
        />
        {icon ? (
          // A bare svg would be painted under the absolute bar on web.
          <View className={styles.icon()}>
            <Icon icon={icon} size={20} />
          </View>
        ) : null}
        <Text numberOfLines={1} className={styles.label()}>
          {label}
        </Text>
      </View>
      {Platform.OS === "web" ? <Text className="sr-only">, </Text> : null}
      <View className={styles.valueColumn()}>
        {valueLabel === undefined ? (
          <CountText
            count={value}
            numberOfLines={1}
            className={styles.value()}
          />
        ) : (
          <Text numberOfLines={1} className={styles.value()}>
            {valueLabel}
          </Text>
        )}
        <Text aria-hidden className={styles.valueSizer()}>
          {valueShapes}
        </Text>
      </View>
      {interactiveList ? (
        <View className={styles.caretSlot()}>
          {pressable ? (
            <Icon
              icon={<CaretRightRegularIcon />}
              size={16}
              className={styles.caret()}
            />
          ) : null}
        </View>
      ) : null}
    </>
  );

  if (pressable) {
    return (
      <View role="listitem">
        <PressableBox
          variant="soft"
          href={href}
          aria-label={accessibleText}
          className={styles.frame()}
          onPress={onPress}
        >
          {content}
        </PressableBox>
      </View>
    );
  }

  return (
    <View
      role="listitem"
      // Native reads a row as one element; web reads its texts in order, and a
      // name on top of them would announce the row twice.
      {...(Platform.OS === "web"
        ? undefined
        : { accessible: true, "aria-label": accessibleText })}
      className={styles.frame()}
    >
      {content}
    </View>
  );
}
