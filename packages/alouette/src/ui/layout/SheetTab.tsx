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
import { isModifiedPress } from "../navigation/isModifiedPress";
import type { SVGIconElement } from "../primitives/Icon";
import { InteractiveIcon } from "../primitives/InteractiveIcon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { SheetTabShape } from "./SheetTabShape";
import { useSheetWithTabsContext } from "./SheetWithTabsContext";

// frame — the place of the tab, the same box in both layers, so the shape falls
// under the pressable without being measured.
// body — the tab at rest is a divider tucked behind the sheet, a tone of ink on
// the ground of the row. Hovered, it comes out, `raised` in the material of a
// button, which no longer melts in the sheet; pressed, it goes back to the
// place the shown tab takes. On web it is painted under the shape of the sheet
// (`z-0`, the shape being `z-1`), whose shadow falls on it and which covers it
// once shown. The body turns to the ground of the sheet meanwhile, for the shape
// to appear over the same color. So nothing between the body and the sheet may
// make a stacking context: the strip and the pressable are `z-auto`, and a
// disabled tab fades its content rather than itself. Native has one: the body
// stops at the sheet, and goes once shown.
// It moves by a translate, off the layout, and the content with it, by less:
// it stays in the middle of what shows of the body. It comes out on the longer
// `ease-enter`, and goes back on the shorter `ease-standard`.
// ring — the focus ring, over the shape.
// gutter — the padding of a label in a row, as an element for it to give way
// before the label is cut, in a row short of room.
// labelFit — in less than 24px, a letter and its ellipsis, the browser paints a
// piece of a letter: the label goes instead. The factor makes the maximum width
// either none or far over the label's.
const sheetTabVariants = tv({
  slots: {
    frame:
      "relative h-control-md flex-row items-center disabled:opacity-100 aria-disabled:opacity-100 web:z-auto",
    body: "pointer-events-none absolute z-0 web:transition-transform duration-fast ease-standard",
    tone: "absolute inset-0 bg-sharp opacity-[0.06]",
    raised:
      "absolute inset-0 bg-interactive-tonal-pressable opacity-0 shadow-m transition-[opacity,background-color,box-shadow] duration-fast ease-standard",
    content:
      "z-2 flex-row items-center web:transition-transform duration-fast ease-standard",
    ring: "pointer-events-none absolute inset-0 z-2 rounded-sm group-focus-visible:focus-ring-inset",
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
    side: { left: {}, right: {}, top: {} },
    stretch: { true: {}, false: {} },
    folded: {
      true: {
        body: "inset-px",
        tone: "rounded-[13px]",
        raised: "rounded-[13px]",
      },
      false: {},
    },
    shown: {
      true: {
        body: "native:opacity-0",
        raised: "bg-screen opacity-100 shadow-none",
      },
      false: {},
    },
    disabled: { true: { content: "opacity-70" }, false: {} },
    // The shape layer repeats the label for its width alone.
    placeholder: {
      true: { content: "native:opacity-0 web:invisible" },
      false: {},
    },
  },
  compoundVariants: [
    {
      folded: false,
      side: "right",
      class: {
        body: "inset-y-px native:left-0 native:right-[7px] web:-left-[16px] web:right-0",
        tone: "rounded-r-[13px]",
        raised: "rounded-r-[13px]",
      },
    },
    {
      folded: false,
      side: "right",
      shown: false,
      class: {
        body: "web:-translate-x-[7px]",
        content: "web:-translate-x-[4px]",
      },
    },
    {
      folded: false,
      side: "right",
      shown: true,
      class: { body: "web:-translate-x-[2px]" },
    },
    {
      folded: false,
      side: "right",
      shown: false,
      disabled: false,
      class: {
        body: "web:group-hover:translate-x-[3px] web:group-focus-visible:translate-x-0 web:group-active:translate-x-0",
        content:
          "web:group-hover:translate-x-px web:group-focus-visible:translate-x-0 web:group-active:translate-x-0",
      },
    },
    {
      folded: false,
      side: "left",
      class: {
        body: "inset-y-px native:left-[7px] native:right-0 web:left-0 web:-right-[16px]",
        tone: "rounded-l-[13px]",
        raised: "rounded-l-[13px]",
      },
    },
    {
      folded: false,
      side: "left",
      shown: false,
      class: {
        body: "web:translate-x-[7px]",
        content: "web:translate-x-[4px]",
      },
    },
    {
      folded: false,
      side: "left",
      shown: true,
      class: { body: "web:translate-x-[2px]" },
    },
    {
      folded: false,
      side: "left",
      shown: false,
      disabled: false,
      class: {
        body: "web:group-hover:-translate-x-[3px] web:group-focus-visible:translate-x-0 web:group-active:translate-x-0",
        content:
          "web:group-hover:-translate-x-px web:group-focus-visible:translate-x-0 web:group-active:translate-x-0",
      },
    },
    {
      folded: false,
      side: "top",
      class: {
        body: "inset-x-px native:top-[7px] native:bottom-0 web:top-0 web:-bottom-[16px]",
        tone: "rounded-t-[13px]",
        raised: "rounded-t-[13px]",
      },
    },
    {
      folded: false,
      side: "top",
      shown: false,
      class: {
        body: "web:translate-y-[7px]",
        content: "web:translate-y-[4px]",
      },
    },
    {
      folded: false,
      side: "top",
      shown: true,
      class: { body: "web:translate-y-[2px]" },
    },
    {
      folded: false,
      side: "top",
      shown: false,
      disabled: false,
      class: {
        body: "web:group-hover:-translate-y-[3px] web:group-focus-visible:translate-y-0 web:group-active:translate-y-0",
        content:
          "web:group-hover:-translate-y-px web:group-focus-visible:translate-y-0 web:group-active:translate-y-0",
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
        body: "web:group-hover:duration-fade web:group-hover:ease-enter",
        raised:
          "group-hover:opacity-100 group-active:bg-interactive-tonal-active group-active:opacity-100",
        content: "web:group-hover:duration-fade web:group-hover:ease-enter",
        foreground:
          "text-muted group-hover:text-on-tonal group-focus-visible:text-sharp group-active:text-on-tonal",
      },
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
   * long as it is shown: the duotone twin of `icon`, which fills as the tab
   * comes out.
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
          if (navigation) {
            if (isModifiedPress(event)) return;
            // Routing is the app's: the anchor must not navigate on its own.
            event.preventDefault();
          }
          onPressTab(tabValue);
        };

  const pressableProps: InteractiveBoxProps = {
    ...roleProps,
    "aria-label": navItemAccessibleName(label, count, countLabel),
    "aria-disabled": isDisabled,
    disabled: isDisabled,
    withFocusVisibleOutline: false,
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
          <View className={styles.body()}>
            <View className={styles.tone()} />
            <View className={styles.raised()} />
          </View>
          {gutter}
          {content}
          {gutter}
          <View className={styles.ring()} />
        </InteractiveBox>
      )}
    />
  );
}
