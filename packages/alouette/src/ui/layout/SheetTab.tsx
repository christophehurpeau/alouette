import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import { useDensity } from "../../core/DensityContext";
import { tv } from "../../core/tv";
import {
  DisabledReasonTooltip,
  hasDisabledReason,
} from "../actions/DisabledReasonTooltip";
import type { AccentScopeProps } from "../containers/AccentScope";
import { InteractiveBox, type InteractiveBoxProps } from "../containers/Box";
import { mergeTooltipTriggerProps } from "../containers/mergeTooltipTriggerProps";
import {
  NavItemCountBadge,
  NavItemCountDot,
  type NavItemCountProps,
  navItemAccessibleName,
  useVisibleNavItemCount,
} from "../navigation/NavItemCount";
import type { SVGIconElement } from "../primitives/Icon";
import { InteractiveIcon } from "../primitives/InteractiveIcon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { SheetTabOutline, SheetTabShape } from "./SheetTabShape";
import { useSheetWithTabsContext } from "./SheetWithTabsContext";

// frame — the place of the tab, the same box in both layers, so the shape falls
// under the pressable without being measured.
// preview — on hover, the tab starts to come out of the sheet: its own outline,
// flat, of the sheet's ground where they join and fading away from it, filled
// while pressed. A ground of another shape, or cut off from the sheet by its
// edge, would read as a button laid over the tab. Folded, there is no sheet to
// come out of. It takes no pointer: its curves reach over the neighbors. It is
// as large as the outline with its curves, which the mask would cut otherwise.
// gutter — the padding of a label in a row, as an element for it to give way
// before the label is cut, in a row short of room.
// labelFit — in less than 24px, a letter and its ellipsis, the browser paints a
// piece of a letter: the label goes instead. The factor makes the maximum width
// either none or far over the label's.
// content — takes the press instead of the pressable, whose preview would
// come off the sheet by 1px.
const sheetTabVariants = tv({
  slots: {
    frame: "relative h-control-md flex-row items-center rounded-sm",
    preview:
      "pointer-events-none absolute opacity-0 transition-opacity duration-fast ease-standard web:group-active:[mask-image:none]",
    outline: "absolute",
    content: "flex-row items-center",
    glyph: "shrink-0",
    foreground: "transition-[color] duration-fast ease-standard",
    labelBox: "min-w-0 shrink",
    labelFit: "web:max-w-[max(0px,calc((100%-24px)*999))] web:overflow-hidden",
    label: "select-none font-body-bold text-base",
    dot: "absolute -right-[4px] -top-[4px]",
    gutter: "w-sm md:w-m min-w-[8px] shrink-[99]",
  },
  variants: {
    variant: {
      icon: { frame: "min-w-control-md shrink-0 justify-center" },
      label: { content: "min-w-0 shrink gap-xs" },
    },
    side: {
      left: { outline: "inset-y-[12px] left-0 right-px" },
      right: { outline: "inset-y-[12px] left-px right-0" },
      top: { outline: "inset-x-[12px] top-0 bottom-px" },
    },
    stretch: { true: {}, false: {} },
    folded: {
      true: { preview: "inset-0 rounded-sm bg-screen" },
      false: {},
    },
    shown: { true: {}, false: {} },
    disabled: {
      true: {},
      false: { content: "group-active:translate-y-px" },
    },
    // The shape layer repeats the label for its width alone.
    placeholder: {
      true: { content: "native:opacity-0 web:invisible" },
      false: {},
    },
  },
  compoundVariants: [
    {
      folded: false,
      side: "left",
      class: {
        preview:
          "-inset-y-[12px] left-0 -right-px web:[mask-image:linear-gradient(to_left,black_15%,rgb(0_0_0/0.4))]",
      },
    },
    {
      folded: false,
      side: "right",
      class: {
        preview:
          "-inset-y-[12px] -left-px right-0 web:[mask-image:linear-gradient(to_right,black_15%,rgb(0_0_0/0.4))]",
      },
    },
    {
      folded: false,
      side: "top",
      class: {
        preview:
          "-inset-x-[12px] top-0 -bottom-px web:[mask-image:linear-gradient(to_top,black_15%,rgb(0_0_0/0.4))]",
      },
    },
    {
      variant: "label",
      side: "top",
      class: { frame: "min-w-control-md shrink justify-center" },
    },
    // Down a side, a tab spans the column: its count is pushed to the end.
    {
      variant: "label",
      side: ["left", "right"],
      class: {
        frame: "shrink-0 px-sm md:px-m",
        content: "grow",
        labelBox: "grow",
      },
    },
    { side: "top", stretch: true, class: { frame: "grow" } },
    {
      shown: false,
      disabled: false,
      class: {
        preview: "group-hover:opacity-100 group-active:opacity-100",
        foreground:
          "text-muted group-hover:text-sharp group-focus-visible:text-sharp group-active:text-sharp",
      },
    },
    {
      folded: true,
      shown: false,
      disabled: false,
      class: { preview: "group-hover:opacity-60" },
    },
    { shown: true, disabled: false, class: { foreground: "text-accent" } },
    {
      shown: false,
      disabled: true,
      class: { foreground: "text-disabled-muted" },
    },
    {
      shown: true,
      disabled: true,
      class: { foreground: "text-disabled-sharp" },
    },
  ],
});

// The tooltip opens over the sheet, where the row has room.
const tooltipSideBySide = { left: "right", right: "left", top: "top" } as const;

export interface SheetTabProps extends NavItemCountProps {
  /** Identifies the tab, matched against the value of the `SheetWithTabs`. */
  value?: string;
  /**
   * In a `navigation`, the destination of the tab, which identifies it instead
   * of `value`. Renders a real `<a href>` on web (native ignores it); expo
   * Router's `<Link asChild>` injects it, so it does not have to be written
   * twice.
   */
  href?: string;
  /**
   * The text of the tab, or with the `icon` variant its accessible name, shown
   * in a tooltip on web.
   */
  label: string;
  /** Required by the `icon` variant, which renders nothing else. */
  icon?: SVGIconElement;
  /**
   * Replaces `icon` while the tab is hovered, focused or pressed, and for as
   * long as it is shown: a duotone twin of `icon`, usually.
   */
  activeIcon?: SVGIconElement;
  /** Accent tinting `activeIcon`, so the glyph changes color as well as weight. */
  activeAccent?: AccentScopeProps["accent"];
  disabled?: boolean;
  /**
   * Why the tab is disabled. A non-empty reason disables it, describes it with
   * the reason and, on web, shows the reason on hover.
   */
  disabledReason?: string | null;
  /**
   * Handles the press instead of `onValueChange`: this is what `<Link asChild>`
   * injects. A handler that navigates on web must call
   * `event.preventDefault()`, as routers do.
   */
  onPress?: (event: GestureResponderEvent) => void;
}

/** One of the `tabs` of a `SheetWithTabs`. */
export function SheetTab({
  value,
  href,
  label,
  icon,
  activeIcon,
  activeAccent,
  count,
  countAccent,
  countLabel,
  disabled,
  disabledReason,
  onPress,
}: SheetTabProps): ReactNode {
  const {
    value: shownValue,
    layer,
    side,
    variant,
    stretch,
    navigation,
    disabled: sheetDisabled,
    onPressTab,
    shownTabId,
    contentId,
  } = useSheetWithTabsContext();
  const density = useDensity();
  const visibleCount = useVisibleNavItemCount(count);
  if (!navigation && value === undefined) {
    throw new Error(
      "SheetTab needs a `value`, or an `href` in a SheetWithTabs `navigation`.",
    );
  }
  const tabValue = navigation ? href : value;
  const shown = tabValue !== undefined && shownValue === tabValue;
  const folded = shownValue === null;
  const isDisabled =
    disabled === true || sheetDisabled || hasDisabledReason(disabledReason);
  const withLabel = variant === "label";
  const styles = sheetTabVariants({
    variant,
    side,
    stretch,
    folded,
    shown,
    disabled: isDisabled,
    placeholder: layer === "shape",
  });

  const gutter =
    withLabel && side === "top" ? <View className={styles.gutter()} /> : null;
  const content = (
    <View className={styles.content()}>
      {icon ? (
        <View className={styles.glyph()}>
          <InteractiveIcon
            icon={icon}
            activeIcon={activeIcon}
            activeAccent={activeAccent}
            active={shown}
            disabled={isDisabled}
            size={withLabel || density === "compact" ? 20 : 24}
            className={styles.foreground()}
          />
          {visibleCount && !withLabel ? (
            <View className={styles.dot()}>
              <NavItemCountDot
                phase={visibleCount.phase}
                accent={countAccent}
                disabled={isDisabled}
              />
            </View>
          ) : null}
        </View>
      ) : null}
      {withLabel ? (
        <View className={styles.labelBox()}>
          <View className={styles.labelFit()}>
            <Text
              numberOfLines={1}
              className={styles.label({ class: styles.foreground() })}
            >
              {label}
            </Text>
          </View>
        </View>
      ) : null}
      {visibleCount && withLabel ? (
        <NavItemCountBadge
          {...visibleCount}
          accent={countAccent}
          disabled={isDisabled}
        />
      ) : null}
    </View>
  );

  if (layer === "shape") {
    return (
      <View className={styles.frame()}>
        <SheetTabShape shown={shown} side={side} />
        {gutter}
        {withLabel ? content : null}
        {gutter}
      </View>
    );
  }

  // react-native's types have no `aria-current`, `aria-controls` nor `href`,
  // which react-native-web forwards and native ignores: spread, they are not
  // checked as props.
  const roleProps = navigation
    ? {
        role: "link" as const,
        // A disabled Pressable never sees the press: without its href, the
        // browser does not follow the link either.
        href: isDisabled ? undefined : href,
        "aria-current": shown ? "page" : undefined,
      }
    : {
        role: "button" as const,
        "aria-expanded": shown,
        ...(shown && { id: shownTabId, "aria-controls": contentId }),
      };

  const pressTab =
    tabValue === undefined
      ? undefined
      : (event: GestureResponderEvent) => {
          // Routing is the app's: the anchor must not navigate on its own.
          if (navigation) event.preventDefault();
          onPressTab(tabValue);
        };

  const pressableProps: InteractiveBoxProps = {
    ...roleProps,
    "aria-label": navItemAccessibleName(label, count, countLabel),
    "aria-disabled": isDisabled,
    disabled: isDisabled,
    withFocusVisibleOutline: "inset",
    withPressEffect: false,
    className: styles.frame({ class: "group" }),
    onPress: onPress ?? pressTab,
  };

  return (
    <DisabledReasonTooltip
      disabledReason={disabledReason}
      label={withLabel ? undefined : label}
      side={tooltipSideBySide[side]}
      render={(triggerProps) => (
        <InteractiveBox
          {...mergeTooltipTriggerProps(pressableProps, triggerProps)}
        >
          <View className={styles.preview()}>
            {folded ? null : (
              <View className={styles.outline()}>
                <SheetTabOutline side={side} />
              </View>
            )}
          </View>
          {gutter}
          {content}
          {gutter}
        </InteractiveBox>
      )}
    />
  );
}
