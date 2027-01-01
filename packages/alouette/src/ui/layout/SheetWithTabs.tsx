import { type ReactNode, useId, useMemo, useRef } from "react";
import { tv } from "../../core/tv";
import { View } from "../primitives/View";
import { LeavingChipContext } from "../selection/LeavingChipContext";
import {
  SheetWithTabsContextProvider,
  type SheetWithTabsContextValue,
} from "./SheetWithTabsContext";

// The sheet and its shown tab are one shape, so the light and the shadow of
// `shadow-s` go around both: on each of them, they would draw a line at the
// joint. It is a layer under the content, which would otherwise be painted
// again with the shadow at each of its changes. React Native has no such filter
// on iOS: there the sheet alone casts the shadow. A filter draws the light
// outside the edge, where `shadow-s` has it inside: it is opaque, and the sheet
// leaves it its 1px, to stay level with the panel beside it.
// The ground is the row's: painted here, it would cut the shadow of that panel.
// The first tab starts where the round corner of the sheet and the tab's own
// curve both end.
// Folded, the content keeps its layout and its scroll positions, without the
// cost of laying it out in the width of the tabs. `invisible` is for a browser
// without `content-visibility`. Native keeps a scroll position under `hidden`.
const sheetWithTabsVariants = tv({
  slots: {
    frame: "min-h-0 py-xs pr-xxs",
    body: "min-h-0 flex-1 flex-row",
    shape:
      "pointer-events-none absolute inset-0 flex-row web:[filter:drop-shadow(0_-1px_0_color-mix(in_srgb,white_20%,var(--color-screen)))_drop-shadow(0_1px_1px_var(--color-dark-shadow))_drop-shadow(0_2px_2px_var(--color-soft-shadow))]",
    sheet: "flex-1 rounded-sm bg-screen native:shadow-s web:mt-px",
    content: "",
    tabs: "w-control-md shrink-0 pt-[28px]",
  },
  variants: {
    folded: {
      true: {
        frame: "shrink-0 pl-xxs",
        content:
          "native:hidden web:invisible web:absolute web:size-0 web:[content-visibility:hidden]",
      },
      false: {
        frame: "min-w-0 flex-1 pl-xs",
        content: "min-h-0 min-w-0 flex-1 overflow-hidden rounded-sm",
      },
    },
  },
});

export interface SheetWithTabsProps {
  /** Names the group of tabs. */
  "aria-label": string;
  /** The tab whose content is shown; null folds the sheet and leaves its tabs. */
  value: string | null;
  /** Called with null when the shown tab is pressed again, to fold the sheet. */
  onValueChange: (value: string | null) => void;
  /** The `SheetTab`s, from top to bottom. */
  tabs: ReactNode;
  /**
   * The content of the shown tab. It stays mounted while the sheet is folded, as
   * it was when last open: what is passed meanwhile shows once it opens again.
   */
  children: ReactNode;
  /**
   * The size of the open sheet with its tabs, which fills its row by default: a
   * width, typically. Folded, it has the width of its tabs.
   */
  className?: string;
}

/**
 * The last column of a row: a raised sheet with its tabs down its right side,
 * the shown one part of the sheet. Pressing it again folds the sheet, which
 * gives its width back to the row and leaves the tabs.
 *
 * It paints no ground: its row is `bg-lowered`, open or folded, with the screen in a
 * raised panel beside it. The sheet has the ground of a screen, so a `surface` in
 * it is raised too.
 */
export function SheetWithTabs({
  "aria-label": ariaLabel,
  value,
  onValueChange,
  tabs,
  children,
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
  const styles = sheetWithTabsVariants({ folded });

  const buttonsContext = useMemo(
    (): SheetWithTabsContextValue => ({
      value,
      layer: "buttons",
      onPressTab: (pressedValue) => {
        onValueChange(pressedValue === value ? null : pressedValue);
      },
      shownTabId,
      contentId,
    }),
    [value, onValueChange, shownTabId, contentId],
  );
  const shapeContext = useMemo(
    (): SheetWithTabsContextValue => ({ ...buttonsContext, layer: "shape" }),
    [buttonsContext],
  );

  return (
    <View
      className={styles.frame({ className: folded ? undefined : className })}
    >
      <View className={styles.body()}>
        {folded ? null : (
          <View aria-hidden className={styles.shape()}>
            <View className={styles.sheet()} />
            <View className={styles.tabs()}>
              <LeavingChipContext value={leavingShapeRef}>
                <SheetWithTabsContextProvider value={shapeContext}>
                  {tabs}
                </SheetWithTabsContextProvider>
              </LeavingChipContext>
            </View>
          </View>
        )}
        <View
          id={contentId}
          role="region"
          aria-labelledby={folded ? undefined : shownTabId}
          aria-hidden={folded}
          className={styles.content()}
        >
          {openChildrenRef.current}
        </View>
        <View role="group" aria-label={ariaLabel} className={styles.tabs()}>
          <SheetWithTabsContextProvider value={buttonsContext}>
            {tabs}
          </SheetWithTabsContextProvider>
        </View>
      </View>
    </View>
  );
}
