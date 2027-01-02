import { type ReactNode, useId, useMemo, useRef } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { tv } from "../../core/tv";
import { AccentScope } from "../containers/AccentScope";
import { View } from "../primitives/View";
import { LeavingChipContext } from "../selection/LeavingChipContext";
import {
  type SheetTabsSide,
  type SheetTabsVariant,
  SheetWithTabsContextProvider,
  type SheetWithTabsContextValue,
} from "./SheetWithTabsContext";

// The sheet and its shown tab are one shape, so the light and the shadow of
// `shadow-s` go around both: on each of them, they would draw a line at the
// joint. It is a layer under the content, which would otherwise be painted
// again with the shadow at each of its changes. React Native has no such filter
// on iOS: there the sheet alone casts the shadow. A filter draws the light
// outside the edge, where `shadow-s` has it inside: it is opaque, and a sheet
// with its tabs down a side leaves it its 1px, to stay level with the panel
// beside it.
// On web it is over the bodies of the tabs at rest, tucked behind the sheet, and
// under their labels (`SheetTab`).
// The ground is the row's: painted here, it would cut the shadow of that panel.
// The first tab starts where the round corner of the sheet and the tab's own
// curve both end.
// Folded, the content keeps its layout and its scroll positions, without the
// cost of laying it out in the width of the tabs. `invisible` is for a browser
// without `content-visibility`. Native keeps a scroll position under `hidden`.
const sheetWithTabsVariants = tv({
  slots: {
    frame: "min-h-0",
    body: "min-h-0 flex-1",
    shape:
      "pointer-events-none absolute inset-0 web:z-1 web:[filter:drop-shadow(0_-1px_0_color-mix(in_srgb,white_20%,var(--color-screen)))_drop-shadow(0_1px_1px_var(--color-dark-shadow))_drop-shadow(0_2px_2px_var(--color-soft-shadow))]",
    sheet: "flex-1 rounded-sm bg-screen native:shadow-s",
    content: "web:z-1",
    tabs: "shrink-0 web:z-auto",
  },
  variants: {
    side: {
      right: {
        frame: "py-xs pr-xxs",
        body: "flex-row",
        shape: "flex-row",
        sheet: "web:mt-px",
        tabs: "pt-[28px]",
      },
      left: {
        frame: "py-xs pl-xxs",
        body: "flex-row",
        shape: "flex-row-reverse",
        sheet: "web:mt-px",
        tabs: "pt-[28px]",
      },
      top: {
        frame: "p-xs",
        body: "flex-col",
        shape: "flex-col-reverse",
        tabs: "flex-row px-[28px]",
      },
    },
    variant: { icon: {}, label: {} },
    folded: {
      true: {
        frame: "shrink-0",
        content:
          "native:hidden web:invisible web:absolute web:size-0 web:[content-visibility:hidden]",
      },
      false: {
        frame: "min-w-0 flex-1",
        content: "min-h-0 min-w-0 flex-1 overflow-hidden rounded-sm",
      },
    },
  },
  compoundVariants: [
    { side: "right", folded: true, class: { frame: "pl-xxs" } },
    { side: "right", folded: false, class: { frame: "pl-xs" } },
    { side: "left", folded: true, class: { frame: "pr-xxs" } },
    { side: "left", folded: false, class: { frame: "pr-xs" } },
    {
      side: ["left", "right"],
      variant: "icon",
      class: { tabs: "w-control-md" },
    },
    {
      side: ["left", "right"],
      variant: "label",
      class: { tabs: "max-w-[220px]" },
    },
  ],
});

interface SheetWithTabsBaseProps {
  /** Names the group of tabs, or the navigation. */
  "aria-label": string;
  /** The `SheetTab`s, in reading order. */
  tabs: ReactNode;
  /**
   * The side of the sheet its tabs stand out of: `right` (the default) or
   * `left` for a column, `top` for a row of tabs over the sheet.
   */
  side?: SheetTabsSide;
  /**
   * `icon` (the default) shows the icon of each tab alone, its label in a
   * tooltip; `label` shows the label, after the icon of a tab that has one.
   */
  variant?: SheetTabsVariant;
  /** The tabs of the `top` side share its width instead of hugging their labels. */
  stretch?: boolean;
  /** Tints the shown tab and the counts. The content keeps its own accent. */
  accent?: AccentOrNeutral;
  /** Disables all the tabs. */
  disabled?: boolean;
  /** Classes of the strip of tabs: the width of labels down a side, typically. */
  tabsClassName?: string;
  /**
   * The size of the open sheet with its tabs, which fills its row by default: a
   * width, typically. Folded, it has the size of its tabs.
   */
  className?: string;
}

export interface SheetWithTabsPanelsProps extends SheetWithTabsBaseProps {
  navigation?: false;
  /** The tab whose content is shown; null folds the sheet and leaves its tabs. */
  value: string | null;
  /** Called with null when the shown tab is pressed again, to fold the sheet. */
  onValueChange: (value: string | null) => void;
  /**
   * The content of the shown tab. It stays mounted while the sheet is folded, as
   * it was when last open: what is passed meanwhile shows once it opens again.
   */
  children: ReactNode;
}

export interface SheetWithTabsNavigationProps extends SheetWithTabsBaseProps {
  /**
   * The tabs are destinations: links, each with its `href`, in a `navigation`
   * landmark. The sheet never folds.
   */
  navigation: true;
  /**
   * The current destination, usually the router's, matched against the `href`
   * of the tabs. None of them stands out when it is the one of no tab.
   */
  value: string;
  /**
   * Called with the `href` of another destination, for the app to navigate. Not
   * needed when the tabs do it themselves (`<Link asChild>`, `onPress`).
   */
  onValueChange?: (href: string) => void;
  /** The current page. */
  children: ReactNode;
}

export type SheetWithTabsProps =
  | SheetWithTabsNavigationProps
  | SheetWithTabsPanelsProps;

/**
 * A raised sheet with its tabs out of one side, the shown one part of the
 * sheet. Beside a screen or under it, its tabs open panels, and pressing the
 * shown one again folds the sheet, which gives its room back and leaves the
 * tabs. With `navigation`, its tabs are the destinations and it holds the page.
 *
 * It paints no ground: what it stands in is `bg-lowered`, open or folded, with
 * the screen in a raised panel beside it. The sheet has the ground of a screen,
 * so a `surface` in it is raised too.
 */
export function SheetWithTabs({
  "aria-label": ariaLabel,
  navigation,
  value,
  onValueChange,
  tabs,
  side = "right",
  variant = "icon",
  stretch = false,
  accent,
  disabled = false,
  children,
  tabsClassName,
  className,
}: SheetWithTabsProps): ReactNode {
  const contentId = useId();
  const shownTabId = useId();
  const leavingShapeRef = useRef<HTMLElement | undefined>(undefined);
  const folded = value === null;
  // The app picks the children from `value`: folded, they are no longer those
  // of the tab that was shown, which would unmount and lose its state.
  const openChildrenRef = useRef(children);
  if (!folded) openChildrenRef.current = children;
  const styles = sheetWithTabsVariants({ side, variant, folded });
  const tabsClasses = styles.tabs({ className: tabsClassName });

  const pressablesContext = useMemo(
    (): SheetWithTabsContextValue => ({
      value,
      layer: "pressables",
      side,
      variant,
      stretch,
      navigation: navigation === true,
      disabled,
      onPressTab: (pressedValue) => {
        if (pressedValue !== value) onValueChange?.(pressedValue);
        // Pressed again, a destination has nothing to fold.
        else if (!navigation) onValueChange(null);
      },
      shownTabId,
      contentId,
    }),
    [
      value,
      side,
      variant,
      stretch,
      navigation,
      disabled,
      onValueChange,
      shownTabId,
      contentId,
    ],
  );
  const shapeContext = useMemo(
    (): SheetWithTabsContextValue => ({ ...pressablesContext, layer: "shape" }),
    [pressablesContext],
  );

  const tabStrip = (
    <AccentScope accent={accent}>
      <View
        role={navigation ? "navigation" : "group"}
        aria-label={ariaLabel}
        className={tabsClasses}
      >
        <SheetWithTabsContextProvider value={pressablesContext}>
          {tabs}
        </SheetWithTabsContextProvider>
      </View>
    </AccentScope>
  );

  return (
    <View
      className={styles.frame({ className: folded ? undefined : className })}
    >
      <View className={styles.body()}>
        {folded ? null : (
          <View aria-hidden className={styles.shape()}>
            <View className={styles.sheet()} />
            <View className={tabsClasses}>
              <LeavingChipContext value={leavingShapeRef}>
                <SheetWithTabsContextProvider value={shapeContext}>
                  {tabs}
                </SheetWithTabsContextProvider>
              </LeavingChipContext>
            </View>
          </View>
        )}
        {/* The order of the DOM is the one of the Tab key. */}
        {side === "right" ? null : tabStrip}
        <View
          id={contentId}
          role={navigation ? undefined : "region"}
          aria-labelledby={folded || navigation ? undefined : shownTabId}
          aria-hidden={folded}
          className={styles.content()}
        >
          {openChildrenRef.current}
        </View>
        {side === "right" ? tabStrip : null}
      </View>
    </View>
  );
}
